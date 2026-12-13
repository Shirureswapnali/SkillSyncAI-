
import { useEffect, useRef, useState } from "react";
import {
  useNavigate,
  useParams,
  useLocation
} from "react-router-dom";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import {
  ArrowLeft,
  ShieldCheck,
  Users,
  Clock3,
  Send,
  X,
  AlertCircle,
  Trash2
} from "lucide-react";

import { api } from "../lib/api";
import { useApp } from "../context/AppContext";
import { Heading } from "../components/Page";
import { StatusBadge } from "../components/Badge";

export default function ProjectDetail() {
  const { id } = useParams();
  const { role, user } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const notificationId = location.state?.notificationId;
  const processedNotification = useRef(null);

  const [showBid, setShowBid] = useState(false);
  const [amount, setAmount] = useState("");
  const [bidSuccess, setBidSuccess] = useState("");
  const [budgetError, setBudgetError] = useState("");

  const currentRole = user?.role || role;

  // Fetch project details.
  const {
    data,
    isLoading,
    isError,
    error
  } = useQuery({
    queryKey: ["project", id],

    queryFn: async () => {
      const response = await api.get(`/projects/${id}`);
      const project = response.data.project;

      if (!project) {
        throw new Error(
          "Project details were not returned by the server."
        );
      }

      return {
        id: project.id,
        clientId: project.client_id,
        title: project.title,
        description: project.description,

        techStack: project.tech_stack || [],

        budgetMin: Number(project.budget_min || 0),
        budgetMax: Number(project.budget_max || 0),

        bidCount: project.bid_count || 0,
        status: project.status || "Open",

        stabilityScore: project.stability_score || 0,
        stabilityLabel:
          project.stability_label || "Not available",

        eligibility: {
          requiredSkills:
            project.eligibility?.requiredSkills || [],

          minExperience:
            project.eligibility?.minExperience || 0,

          developerType:
            project.eligibility?.developerType || "Any"
        }
      };
    },

    enabled: Boolean(id)
  });

  // Fetch bids submitted by the logged-in developer.
  const {
    data: myBidsData,
    isLoading: myBidsLoading,
    isError: myBidsError
  } = useQuery({
    queryKey: ["my-bids"],

    queryFn: async () => {
      const response = await api.get("/my-bids");
      return response.data;
    },

    enabled: currentRole === "Developer"
  });

  // Find this developer's bid for the current project.
  const myBid = myBidsData?.bids?.find(
    (bid) => String(bid.project_id) === String(id)
  );

  // Submit a new bid.
  const bidMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(
        `/projects/${id}/bids`,
        {
          amount: Number(amount),
          proposal: "Developer bid submitted."
        }
      );

      return response.data;
    },

    onSuccess: (response) => {
      setBidSuccess(
        response.message ||
        "Your bid has been submitted successfully."
      );

      setAmount("");
      setShowBid(false);
      setBudgetError("");

      queryClient.invalidateQueries({
        queryKey: ["my-bids"]
      });

      queryClient.invalidateQueries({
        queryKey: ["project", id]
      });
    }
  });

  // Delete project.
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await api.delete(`/projects/${id}`);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects"]
      });

      queryClient.removeQueries({
        queryKey: ["project", id]
      });

      navigate("/projects", {
        replace: true
      });
    }
  });

  // Validate bid amount against the project budget.
  const validateBidAmount = (value) => {
    if (!value || !data) {
      setBudgetError("");
      return true;
    }

    const enteredAmount = Number(value);

    if (!Number.isFinite(enteredAmount) || enteredAmount <= 0) {
      setBudgetError("Please enter a valid positive bid amount.");
      return false;
    }

    if (enteredAmount < data.budgetMin) {
      setBudgetError(
        `Your bid is below the minimum budget of ₹${data.budgetMin.toLocaleString("en-IN")}.`
      );
      return false;
    }

    if (enteredAmount > data.budgetMax) {
      setBudgetError(
        `Your bid exceeds the maximum budget of ₹${data.budgetMax.toLocaleString("en-IN")}.`
      );
      return false;
    }

    setBudgetError("");
    return true;
  };

  // Mark notification as read after project details load.
  useEffect(() => {
    if (
      isLoading ||
      isError ||
      !data?.id ||
      !notificationId ||
      processedNotification.current === notificationId
    ) {
      return;
    }

    processedNotification.current = notificationId;

    async function markAsRead() {
      try {
        await api.patch(
          `/notifications/${notificationId}/read`
        );

        window.dispatchEvent(
          new Event("skillsync-notifications-updated")
        );

        navigate(location.pathname, {
          replace: true,
          state: null
        });

      } catch (requestError) {
        processedNotification.current = null;

        console.error(
          "Could not mark notification as read:",
          requestError
        );
      }
    }

    markAsRead();

  }, [
    isLoading,
    isError,
    data,
    notificationId,
    navigate,
    location.pathname
  ]);

  // Loading state.
  if (isLoading) {
    return (
      <div className="card h-96 animate-pulse" />
    );
  }

  // Error state.
  if (isError) {
    return (
      <div className="card p-6">
        <h2 className="font-bold text-red-600">
          Unable to load project
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error?.response?.data?.message ||
            error?.message ||
            "Please check your backend connection and try again."}
        </p>

        <button
          className="btn btn-secondary mt-4"
          onClick={() => navigate("/projects")}
        >
          <ArrowLeft size={15} />
          Back to projects
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card p-6">
        Project not found.
      </div>
    );
  }

  const bidError =
    bidMutation.error?.response?.data?.message ||
    bidMutation.error?.response?.data?.msg ||
    bidMutation.error?.message;

  const deleteError =
    deleteMutation.error?.response?.data?.message ||
    deleteMutation.error?.message;

  // Only the owner Client can delete this project.
  const isProjectOwner =
    currentRole === "Client" &&
    String(data.clientId) === String(user?.id);

  function handleDeleteProject() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${data.title}"?\n\nThis action cannot be undone.`
    );

    if (confirmed) {
      deleteMutation.mutate();
    }
  }

  return (
    <>
      {/* BACK BUTTON */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          onClick={() => navigate("/projects")}
          className="flex items-center gap-2 text-xs font-bold text-slate-500"
        >
          <ArrowLeft size={15} />
          Back to projects
        </button>

        {/* DELETE BUTTON - TOP RIGHT, INSIDE PROJECT DETAIL */}
        {isProjectOwner && (
          <button
            type="button"
            onClick={handleDeleteProject}
            disabled={deleteMutation.isPending}
            className="btn border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={15} />

            {deleteMutation.isPending
              ? "Deleting..."
              : "Delete Project"}
          </button>
        )}
      </div>

      {deleteError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          Unable to delete project: {deleteError}
        </div>
      )}

      {/* PAGE HEADING */}
      <Heading
        eyebrow="PROJECT DETAIL"
        title={data.title}
        copy={data.description}
        action={<StatusBadge status={data.status} />}
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">

        {/* LEFT COLUMN */}
        <div className="space-y-5">

          {/* PROJECT INFORMATION */}
          <div className="card p-5">

            <div className="grid gap-4 sm:grid-cols-3">

              <div>
                <div className="text-[10px] font-black text-slate-400">
                  BUDGET
                </div>

                <div className="mt-1 text-xl font-black">
                  ₹{data.budgetMin.toLocaleString("en-IN")}–
                  ₹{data.budgetMax.toLocaleString("en-IN")}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-black text-slate-400">
                  PROPOSALS
                </div>

                <div className="mt-1 text-xl font-black">
                  {data.bidCount}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-black text-slate-400">
                  STABILITY
                </div>

                <div className="mt-1 text-xl font-black text-emerald-700">
                  {data.stabilityScore}%
                </div>
              </div>

            </div>

            {/* TECH STACK */}
            <div className="mt-6 flex flex-wrap gap-2">
              {data.techStack.map((skill) => (
                <span
                  key={skill}
                  className="badge bg-slate-100 text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* AI PROJECT SIGNALS */}
            <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <ShieldCheck size={16} />
                AI project signals
              </div>

              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">

                <div>
                  <b>Stability</b>

                  <div className="mt-1 text-slate-600">
                    {data.stabilityLabel}
                  </div>
                </div>

                <div>
                  <b>Duplicate risk</b>

                  <div className="mt-1 text-slate-600">
                    Not available
                  </div>
                </div>

                <div>
                  <b>Scope quality</b>

                  <div className="mt-1 text-slate-600">
                    Not available
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* ELIGIBILITY */}
          <div className="card p-5">

            <div className="flex items-center justify-between">

              <div>
                <div className="text-[10px] font-black tracking-widest text-slate-400">
                  ELIGIBILITY
                </div>

                <h2 className="mt-1 text-lg font-black">
                  Who should bid
                </h2>
              </div>

              <Users
                size={18}
                className="text-emerald-700"
              />

            </div>

            <div className="mt-4 space-y-3 text-sm">

              <div>
                <span className="text-slate-500">
                  Required skills
                </span>

                <div className="mt-1 flex flex-wrap gap-2">

                  {data.eligibility.requiredSkills.length > 0 ? (

                    data.eligibility.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="badge bg-emerald-50 text-emerald-700"
                      >
                        {skill}
                      </span>
                    ))

                  ) : (

                    <span className="text-slate-500">
                      No specific skills listed.
                    </span>

                  )}

                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">
                  Minimum experience
                </span>

                <b>
                  {data.eligibility.minExperience}+ years
                </b>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">
                  Developer type
                </span>

                <b>
                  {data.eligibility.developerType}
                </b>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">

          {/* DEVELOPER BIDDING */}
          {currentRole === "Developer" && data.status === "Open" && (

            <div className="card p-5">

              <div className="flex items-center justify-between">

                <div>
                  <div className="text-[10px] font-black tracking-widest text-emerald-700">
                    BID ON THIS PROJECT
                  </div>

                  <h2 className="mt-1 text-lg font-black">
                    {myBid ? "Your submitted bid" : "Submit bid"}
                  </h2>
                </div>

                <Clock3
                  size={18}
                  className="text-slate-400"
                />

              </div>

              {/* BID HISTORY LOADING */}
              {myBidsLoading ? (

                <p className="mt-4 text-sm text-slate-500">
                  Checking your previous bids...
                </p>

              ) : myBidsError ? (

                <p className="mt-4 text-sm text-red-600">
                  Unable to load your bid history. Please refresh the page.
                </p>

              ) : myBid ? (

                /* EXISTING BID */
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                  <div className="text-xs font-bold text-emerald-700">
                    YOUR BIDDING AMOUNT
                  </div>

                  <div className="mt-1 text-2xl font-black text-emerald-800">
                    ₹{Number(myBid.amount).toLocaleString("en-IN")}
                  </div>

                  <div className="mt-4 text-xs font-bold text-slate-600">
                    Your proposal
                  </div>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {myBid.proposal}
                  </p>

                  <div className="mt-4 flex items-center justify-between">

                    <span className="text-xs text-slate-500">
                      Bid status
                    </span>

                    <StatusBadge status={myBid.status} />

                  </div>

                </div>

              ) : (

                /* NEW BID FORM */
                <>
                  {bidSuccess && (
                    <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                      {bidSuccess}
                    </div>
                  )}

                  {bidError && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                      {bidError}
                    </div>
                  )}

                  {showBid ? (

                    <div className="mt-4 space-y-3">

                      {/* BUDGET ERROR */}
                      {budgetError && (
                        <div
                          role="alert"
                          className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 shadow-sm"
                        >
                          <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-600"
                          />

                          <div className="flex-1">
                            <p className="font-bold">
                              Invalid bidding amount
                            </p>

                            <p className="mt-1">
                              {budgetError}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setBudgetError("")}
                            className="text-red-500 hover:text-red-700"
                            aria-label="Close error"
                          >
                            <X size={17} />
                          </button>
                        </div>
                      )}

                      {/* ONLY BIDDING AMOUNT */}
                      <div>
                        <label className="mb-2 block text-xs font-bold text-slate-600">
                          Your bidding amount (₹)
                        </label>

                        <input
                          className={`input ${
                            budgetError
                              ? "border-red-500 focus:border-red-500"
                              : ""
                          }`}
                          type="number"
                          min={data.budgetMin}
                          max={data.budgetMax}
                          step="0.01"
                          placeholder="Enter your bidding amount"
                          value={amount}
                          onChange={(e) => {
                            setAmount(e.target.value);
                            validateBidAmount(e.target.value);
                            bidMutation.reset();
                          }}
                        />

                        <p className="mt-1 text-xs text-slate-400">
                          Allowed budget: ₹{data.budgetMin.toLocaleString("en-IN")}
                          {" – "}
                          ₹{data.budgetMax.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="flex justify-end gap-2">

                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            setShowBid(false);
                            setBudgetError("");
                            setAmount("");
                            bidMutation.reset();
                          }}
                          disabled={bidMutation.isPending}
                        >
                          Cancel
                        </button>

                        <button
                          className="btn btn-primary"
                          disabled={
                            bidMutation.isPending ||
                            !amount ||
                            !Number.isFinite(Number(amount)) ||
                            Number(amount) <= 0 ||
                            Number(amount) < data.budgetMin ||
                            Number(amount) > data.budgetMax
                          }
                          onClick={() => {
                            if (validateBidAmount(amount)) {
                              bidMutation.mutate();
                            }
                          }}
                        >
                          <Send size={15} />

                          {bidMutation.isPending
                            ? "Submitting..."
                            : "Submit bid"}
                        </button>

                      </div>

                    </div>

                  ) : (

                    <button
                      className="btn btn-primary mt-4 w-full"
                      onClick={() => {
                        setBidSuccess("");
                        setBudgetError("");
                        bidMutation.reset();
                        setShowBid(true);
                      }}
                    >
                      Place a bid
                    </button>

                  )}

                </>
              )}

            </div>

          )}

        </div>
      </div>
    </>
  );
}
