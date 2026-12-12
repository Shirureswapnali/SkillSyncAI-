
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Heading, ProjectLink } from "../components/Page";
import { StatusBadge } from "../components/Badge";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";


function CreateProject({ onClose }) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: "",
    description: "",
    techStack: "React, FastAPI",
    budgetMin: "3000",
    budgetMax: "7500",
    biddingDeadline: "",
    requiredSkills: "React, JavaScript",
    minExperience: "2"
  });

  const [formError, setFormError] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      const techStack = form.techStack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const requiredSkills = form.requiredSkills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        techStack,
        budgetMin: Number(form.budgetMin),
        budgetMax: Number(form.budgetMax),
        biddingDeadline: form.biddingDeadline || null,
        eligibility: {
          requiredSkills,
          minExperience: Number(form.minExperience),
          techStack,
          developerType: "Any"
        }
      };

      const response = await api.post("/projects", payload);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      onClose();
    },

    onError: (error) => {
      setFormError(
        error.response?.data?.message ||
        "Unable to create the project. Please try again."
      );
    }
  });

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setFormError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const min = Number(form.budgetMin);
    const max = Number(form.budgetMax);

    if (min <= 0 || max <= 0 || max < min) {
      setFormError("Please enter a valid budget range.");
      return;
    }

    if (form.description.trim().length < 20) {
      setFormError("Description must contain at least 20 characters.");
      return;
    }

    mutation.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-auto p-6">

        <div className="flex items-start justify-between">
          <div>
            <div className="text-[10px] font-black tracking-widest text-emerald-700">
              NEW PROJECT
            </div>

            <h2 className="mt-1 text-2xl font-black">
              Post a project
            </h2>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            <label className="sm:col-span-2 text-xs font-bold text-slate-600">
              Project title

              <input
                className="input mt-1"
                name="title"
                value={form.title}
                onChange={updateField}
                maxLength={200}
                required
                placeholder="Enter your project title"
              />
            </label>

            <label className="sm:col-span-2 text-xs font-bold text-slate-600">
              Technology stack

              <input
                className="input mt-1"
                name="techStack"
                value={form.techStack}
                onChange={updateField}
                placeholder="React, Python, Flask"
              />

              <span className="mt-1 block font-normal text-slate-400">
                Separate technologies with commas.
              </span>
            </label>

            <label className="text-xs font-bold text-slate-600">
              Minimum budget

              <input
                className="input mt-1"
                type="number"
                name="budgetMin"
                min="1"
                step="0.01"
                value={form.budgetMin}
                onChange={updateField}
                required
              />
            </label>

            <label className="text-xs font-bold text-slate-600">
              Maximum budget

              <input
                className="input mt-1"
                type="number"
                name="budgetMax"
                min="1"
                step="0.01"
                value={form.budgetMax}
                onChange={updateField}
                required
              />
            </label>

            <label className="text-xs font-bold text-slate-600">
              Bidding deadline

              <input
                className="input mt-1"
                type="datetime-local"
                name="biddingDeadline"
                value={form.biddingDeadline}
                onChange={updateField}
              />
            </label>

            <label className="text-xs font-bold text-slate-600">
              Minimum experience (years)

              <input
                className="input mt-1"
                type="number"
                name="minExperience"
                min="0"
                max="50"
                value={form.minExperience}
                onChange={updateField}
              />
            </label>

            <label className="sm:col-span-2 text-xs font-bold text-slate-600">
              Required skills

              <input
                className="input mt-1"
                name="requiredSkills"
                value={form.requiredSkills}
                onChange={updateField}
                placeholder="React, JavaScript, Python"
              />
            </label>

            <label className="sm:col-span-2 text-xs font-bold text-slate-600">
              Project description

              <textarea
                className="input mt-1 min-h-32"
                name="description"
                value={form.description}
                onChange={updateField}
                minLength={20}
                required
                placeholder="Describe your project requirements, goals and expected deliverables..."
              />
            </label>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Creating..." : "Publish project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


export default function Projects() {
  const { role, user } = useApp();

  // Prefer the authenticated user's role for presentation.
  // The backend independently enforces authorization.
  const currentRole = user?.role || role;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const {
    data: projects = [],
    isLoading,
    isError,
    error
  } = useQuery({
    queryKey: ["projects", search, status],

    queryFn: async () => {
      const response = await api.get("/projects", {
        params: {
          search: search.trim(),
          status
        }
      });

      return response.data.projects || [];
    }
  });

  const isClient = currentRole === "Client";

  return (
    <>
      <Heading
        eyebrow="PROJECTS"
        title={
          isClient
            ? "Your project portfolio."
            : "Work that fits your signal."
        }
        copy={
          isClient
            ? "Keep scope, signal quality, and decisions in one considered place."
            : "Eligibility is checked before you spend time on a proposal."
        }
        action={
          isClient ? (
            <button
              className="btn btn-primary"
              onClick={() => setShowCreate(true)}
            >
              <Plus size={16} />
              Post a project
            </button>
          ) : (
            <button
              className="btn btn-secondary"
              onClick={() =>
                setStatus(status === "Open" ? "" : "Open")
              }
            >
              <Filter size={16} />
              {status === "Open" ? "Clear filter" : "Show open only"}
            </button>
          )
        }
      />

      <div className="card mb-5 flex flex-col gap-3 p-3 md:flex-row">

        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={16}
          />

          <input
            className="input pl-9"
            placeholder="Search projects and skills..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="input md:w-48"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All projects</option>
          <option value="Open">Open</option>
          <option value="Bidding Closed">Bidding Closed</option>
          <option value="Awarded">Awarded</option>
          <option value="Completed">Completed</option>
        </select>

        <div className="flex items-center gap-2 px-2 text-xs font-bold text-slate-500">
          <SlidersHorizontal size={15} />

          {isLoading
            ? "Loading..."
            : `${projects.length} results`}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              className="card h-20 animate-pulse"
              key={item}
            />
          ))}
        </div>
      ) : isError ? (
        <div className="card p-6 text-center">
          <h3 className="font-bold text-red-600">
            Unable to load projects
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {error.response?.data?.message ||
              "Please check your login and backend connection, then try again."}
          </p>
        </div>
      ) : projects.length > 0 ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {projects.map((project) => (
            <div key={project.id} className="relative">
              <ProjectLink project={project} />

              <div className="absolute bottom-4 left-16">
                <StatusBadge status={project.status} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <h3 className="font-bold text-slate-800">
            No projects match that view.
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try a broader search or clear the filters.
          </p>

          {(search || status) && (
            <button
              className="btn btn-secondary mt-4"
              onClick={() => {
                setSearch("");
                setStatus("");
              }}
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {showCreate && (
        <CreateProject
          onClose={() => setShowCreate(false)}
        />
      )}
    </>
  );
}
