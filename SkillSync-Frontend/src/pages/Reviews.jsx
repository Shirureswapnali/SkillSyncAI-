
import { useEffect, useState } from "react";
import {
  Star,
  MessageSquare,
  Send,
  Loader2,
  UserRound,
  BriefcaseBusiness,
  ArrowLeft,
  CheckCircle2,
  ClipboardList
} from "lucide-react";

import { Heading } from "../components/Page";
import { api } from "../lib/api";

export default function Reviews() {
  const role = localStorage.getItem("skillsync-role");

  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [selectedProject, setSelectedProject] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch projects and reviews from the backend
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const reviewResponse = await api.get("/reviews");
      setReviews(reviewResponse.data.reviews || []);

      if (role === "Client") {
        const projectResponse = await api.get(
          "/reviews/eligible-projects"
        );

        setProjects(projectResponse.data.projects || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to load project reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role === "Client" || role === "Developer") {
      loadData();
    } else {
      setLoading(false);
      setError("Please log in to access reviews.");
    }
  }, [role]);

  // Open review screen for the selected project
  const openReviewPage = (project) => {
    setSelectedProject(project);
    setRating(5);
    setComment("");
    setError("");
    setSuccess("");
  };

  // Return to project cards
  const closeReviewPage = () => {
    setSelectedProject(null);
    setRating(5);
    setComment("");
    setError("");
  };

  // Submit review
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/reviews", {
        project_id: selectedProject.project_id,
        rating,
        comment: comment.trim()
      });

      setSuccess("Your rating has been submitted successfully.");

      await loadData();

      setSelectedProject(null);
      setRating(5);
      setComment("");

    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to submit your rating."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="animate-spin" size={28} />
        <span className="ml-3">Loading projects...</span>
      </div>
    );
  }

  // REVIEW FORM SCREEN
  if (selectedProject) {
    return (
      <div className="space-y-6">

        <button
          onClick={closeReviewPage}
          className="flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft size={18} />
          Back to Projects
        </button>

        <Heading
          eyebrow="PROJECT REVIEW"
          title="Rate Your Experience"
          copy="Share your feedback about the Developer who worked on this project."
        />

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-xl border bg-white p-6 shadow-sm">

          <div className="mb-6 rounded-lg bg-slate-50 p-4">
            <div className="mb-4 flex items-center gap-3">
              <BriefcaseBusiness className="text-indigo-600" />
              <div>
                <p className="text-sm text-slate-500">
                  Project Name
                </p>
                <h3 className="font-bold">
                  {selectedProject.project_title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <UserRound className="text-indigo-600" />
              <div>
                <p className="text-sm text-slate-500">
                  Developer
                </p>
                <h3 className="font-bold">
                  {selectedProject.developer_name}
                </h3>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-3 block font-semibold">
                Give Your Rating
              </label>

              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                  >
                    <Star
                      size={34}
                      className={
                        value <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }
                    />
                  </button>
                ))}

                <span className="ml-2 font-bold text-amber-600">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Write a Review
                <span className="ml-2 text-sm font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this Developer (optional)..."
                rows={5}
                maxLength={2000}
                className="w-full rounded-lg border border-slate-300 p-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {comment.length}/2000 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}

              {submitting ? "Submitting..." : "Submit Rating"}
            </button>

          </form>
        </div>
      </div>
    );
  }

  // MAIN PROJECT CARD SCREEN
  return (
    <div className="space-y-6">

      <Heading
        eyebrow="REVIEWS & RATINGS"
        title="Project Reviews"
        copy={
          role === "Client"
            ? "Select a completed project and rate the Developer who worked on it."
            : "See the ratings and feedback Clients have given you."
        }
      />

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </div>
      )}

      {role === "Client" && (
        <>
          <h2 className="text-xl font-bold">
            Completed Projects
          </h2>

          {projects.length === 0 ? (
            <div className="rounded-xl border bg-white p-10 text-center">
              <ClipboardList
                size={40}
                className="mx-auto mb-3 text-slate-400"
              />

              <h3 className="font-bold">
                No Projects Available for Review
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Completed projects with an assigned Developer
                will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {projects.map((project) => (
                <div
                  key={project.project_id}
                  className="rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >

                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Completed
                    </span>

                    <BriefcaseBusiness
                      size={22}
                      className="text-indigo-600"
                    />
                  </div>

                  <h3 className="mb-4 text-lg font-bold">
                    {project.project_title}
                  </h3>

                  <div className="mb-5 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                    <div className="rounded-full bg-indigo-100 p-2">
                      <UserRound
                        size={20}
                        className="text-indigo-600"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        Developer
                      </p>

                      <p className="truncate font-semibold">
                        {project.developer_name}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => openReviewPage(project)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
                  >
                    <Star size={17} />
                    Review
                  </button>

                </div>
              ))}

            </div>
          )}
        </>
      )}

      {/* Reviews received by Developer */}
      {role === "Developer" && (
        <>
          <h2 className="text-xl font-bold">
            Reviews Received
          </h2>

          {reviews.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center">
              <MessageSquare
                size={35}
                className="mx-auto mb-3 text-slate-400"
              />
              No reviews received yet.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <h3 className="font-bold">
                    {review.project_title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Client: {review.client_name}
                  </p>

                  <div className="my-4 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        size={19}
                        className={
                          value <= review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    ))}
                    <span className="ml-2 font-bold">
                      {review.rating}/5
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">
                    {review.comment || "No written comment provided."}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs text-green-700">
                    <CheckCircle2 size={15} />
                    Submitted
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
