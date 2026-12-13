
import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import "./ClientBiddingDrawer.css";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const getTimeAgo = (date) => {
  if (!date) return "Recently submitted";

  const timestamp = new Date(date).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Recently submitted";
  }

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 60000)
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  return `${Math.floor(hours / 24)} days ago`;
};

const ClientBiddingDrawer = ({
  isOpen,
  onClose,
  project = {},
  matchedDevelopers = [],
  onViewAllBids,
  onViewDeveloper,
  onMessageDeveloper
}) => {
  const [activeTab, setActiveTab] = useState("bids");
  const [timeLeft, setTimeLeft] = useState(null);

  const [bids, setBids] = useState([]);
  const [loadingBids, setLoadingBids] = useState(false);
  const [bidsError, setBidsError] = useState("");

  const [updatingBidId, setUpdatingBidId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const startingAmount = Number(project.startingAmount ?? 15000);
  const minimumAmount = Number(project.minimumAmount ?? 8000);

  const projectName = project.title || "Project";
  const projectId = project.id;

  // Fetch actual bids from Flask.
  const fetchBids = async () => {
    if (!projectId) return;

    setLoadingBids(true);
    setBidsError("");

    try {
      const response = await api.get(
        `/projects/${projectId}/bids`
      );

      const serverBids = response.data.bids || [];

      const formattedBids = serverBids.map((bid) => ({
        ...bid,

        developerName:
          bid.developer_name || "Unknown Developer",

        avatar: getInitials(
          bid.developer_name || "Developer"
        ),

        timestamp: bid.created_at
          ? new Date(bid.created_at).getTime()
          : 0,

        submittedAt: getTimeAgo(bid.created_at),

        proposal: bid.proposal || "",

        status: bid.status || "Pending"
      }));

      setBids(formattedBids);

    } catch (error) {
      console.error("Could not fetch project bids:", error);

      setBidsError(
        error.response?.data?.message ||
        "Unable to load bids. Please try again."
      );

    } finally {
      setLoadingBids(false);
    }
  };

  // Fetch whenever the drawer opens or project changes.
  useEffect(() => {
    if (isOpen && projectId) {
      fetchBids();
    }

    if (!isOpen) {
      setActionError("");
      setActionSuccess("");
    }
  }, [isOpen, projectId]);

  // Countdown timer.
  useEffect(() => {
    if (!isOpen) return;

    const deadline = project.deadline
      ? new Date(project.deadline).getTime()
      : NaN;

    if (!Number.isFinite(deadline)) {
      setTimeLeft(null);
      return;
    }

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor((deadline - Date.now()) / 1000)
      );

      setTimeLeft(remaining);
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [isOpen, project.deadline]);

  // Sort bids newest first.
  const sortedBids = useMemo(() => {
    return [...bids].sort(
      (a, b) => b.timestamp - a.timestamp
    );
  }, [bids]);

  // Only pending bids count as active bids.
  const activeBids = useMemo(() => {
    return bids.filter(
      (bid) => bid.status === "Pending"
    );
  }, [bids]);

  const lowestBid = activeBids.length
    ? Math.min(
        ...activeBids.map((bid) => Number(bid.amount))
      )
    : null;

  // Top three matched developers.
  const topDevelopers = useMemo(() => {
    return [...matchedDevelopers]
      .sort((a, b) => b.match - a.match)
      .slice(0, 3);
  }, [matchedDevelopers]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  // Accept or reject a developer's bid.
  const updateBidStatus = async (bidId, status) => {
    setUpdatingBidId(bidId);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await api.patch(
        `/bids/${bidId}/status`,
        { status }
      );

      setActionSuccess(
        response.data.message ||
        `Bid ${status.toLowerCase()} successfully.`
      );

      // Refresh actual bids after the update.
      await fetchBids();

    } catch (error) {
      console.error("Could not update bid:", error);

      setActionError(
        error.response?.data?.message ||
        "Unable to update bid. Please try again."
      );

    } finally {
      setUpdatingBidId(null);
    }
  };

  if (!isOpen) return null;

  const auctionClosed =
    timeLeft !== null && timeLeft <= 0;

  return (
    <div
      className="cbd-overlay"
      onClick={onClose}
    >
      <div
        className="client-bidding-drawer"
        onClick={(event) => event.stopPropagation()}
      >

        {/* HEADER */}
        <div className="cbd-header">
          <div>
            <div className="cbd-heading">
              <h2>Bidding Room</h2>

              <span
                className={`cbd-status ${
                  auctionClosed || timeLeft === null
                    ? "closed"
                    : ""
                }`}
              >
                <span className="cbd-status-dot"></span>

                {timeLeft === null
                  ? "DEADLINE NOT SET"
                  : auctionClosed
                    ? "CLOSED"
                    : "LIVE"}
              </span>
            </div>

            <p>{projectName}</p>

            <span className="cbd-project-id">
              Project ID: {projectId || "Not available"}
            </span>
          </div>

          <button
            className="cbd-close"
            onClick={onClose}
            aria-label="Close bidding drawer"
          >
            ×
          </button>
        </div>

        <div className="cbd-content">

          {/* STARTING AND MINIMUM AMOUNT */}
          <div className="cbd-amount-grid">

            <div className="cbd-amount-card">
              <span>STARTING AMOUNT</span>
              <h3>{formatCurrency(startingAmount)}</h3>
            </div>

            <div className="cbd-amount-card">
              <span>MINIMUM AMOUNT</span>
              <h3>{formatCurrency(minimumAmount)}</h3>
            </div>

          </div>

          {/* COUNTDOWN */}
          <div className="cbd-countdown">
            <span className="cbd-section-label">
              TIME REMAINING
            </span>

            <h2>
              {timeLeft === null
                ? "No deadline"
                : formatTime(timeLeft)}
            </h2>

            <p>
              {timeLeft === null
                ? "A bidding deadline has not been set"
                : auctionClosed
                  ? "Bidding period has ended"
                  : "Hours : Minutes : Seconds"}
            </p>
          </div>

          {/* CURRENT LOWEST BID */}
          <div className="cbd-current-bid">
            <div>
              <span>CURRENT LOWEST BID</span>

              <h2>
                {lowestBid === null
                  ? "No bids yet"
                  : formatCurrency(lowestBid)}
              </h2>

              <p>
                {activeBids.length} pending bidder
                {activeBids.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="cbd-trophy">↓</div>
          </div>

          {/* SUCCESS AND ERROR MESSAGES */}
          {actionSuccess && (
            <div className="cbd-message cbd-success">
              {actionSuccess}
            </div>
          )}

          {actionError && (
            <div className="cbd-message cbd-error">
              {actionError}
            </div>
          )}

          {/* TABS */}
          <div className="cbd-tabs">
            <button
              className={
                activeTab === "bids" ? "active" : ""
              }
              onClick={() => setActiveTab("bids")}
            >
              Developer Bids ({bids.length})
            </button>

            <button
              className={
                activeTab === "matched" ? "active" : ""
              }
              onClick={() => setActiveTab("matched")}
            >
              Matched Developers
            </button>
          </div>

          {/* ACTUAL DEVELOPER BIDS */}
          {activeTab === "bids" && (
            <div className="cbd-section">

              <div className="cbd-section-heading">
                <h3>Developer Bids</h3>

                <button
                  className="cbd-text-button"
                  onClick={() => {
                    fetchBids();
                    onViewAllBids?.();
                  }}
                >
                  Refresh ↻
                </button>
              </div>

              {loadingBids ? (

                <div className="cbd-empty">
                  Loading developer bids...
                </div>

              ) : bidsError ? (

                <div className="cbd-empty">
                  <p>{bidsError}</p>

                  <button
                    className="cbd-text-button"
                    onClick={fetchBids}
                  >
                    Try again
                  </button>
                </div>

              ) : sortedBids.length === 0 ? (

                <div className="cbd-empty">
                  No bids received yet.
                </div>

              ) : (

                sortedBids.slice(0, 3).map((bid) => (

                  <div
                    className="cbd-bid-card"
                    key={bid.id}
                  >

                    <div className="cbd-developer-info">

                      <div className="cbd-avatar">
                        {bid.avatar}
                      </div>

                      <div>
                        <h4>{bid.developerName}</h4>

                        <span>{bid.submittedAt}</span>
                      </div>

                    </div>

                    <div className="cbd-bid-right">

                      <strong>
                        {formatCurrency(bid.amount)}
                      </strong>

                      {Number(bid.amount) === lowestBid &&
                        bid.status === "Pending" && (
                          <span className="cbd-lowest-tag">
                            Lowest Bid
                          </span>
                        )}

                    </div>

                    {/* BID STATUS */}
                    <div className="cbd-bid-status">
                      Status: <strong>{bid.status}</strong>
                    </div>

                    {/* PROPOSAL */}
                    <div className="cbd-proposal">
                      <span>Developer Proposal</span>

                      <p>{bid.proposal}</p>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="cbd-bid-actions">

                      <button
                        onClick={() =>
                          onViewDeveloper?.(bid)
                        }
                      >
                        View Proposal
                      </button>

                      <button
                        onClick={() =>
                          onMessageDeveloper?.(bid)
                        }
                      >
                        Message
                      </button>

                    </div>

                    {/* ACCEPT / REJECT */}
                    {bid.status === "Pending" && (
                      <div className="cbd-review-actions">

                        <button
                          className="cbd-accept-button"
                          disabled={
                            updatingBidId === bid.id ||
                            auctionClosed
                          }
                          onClick={() =>
                            updateBidStatus(
                              bid.id,
                              "Accepted"
                            )
                          }
                        >
                          {updatingBidId === bid.id
                            ? "Updating..."
                            : "Accept Bid"}
                        </button>

                        <button
                          className="cbd-reject-button"
                          disabled={
                            updatingBidId === bid.id ||
                            auctionClosed
                          }
                          onClick={() =>
                            updateBidStatus(
                              bid.id,
                              "Rejected"
                            )
                          }
                        >
                          Reject
                        </button>

                      </div>
                    )}

                  </div>

                ))

              )}

            </div>
          )}

          {/* MATCHED DEVELOPERS */}
          {activeTab === "matched" && (
            <div className="cbd-section">

              <div className="cbd-section-heading">
                <h3>Best Matched Developers</h3>

                <span className="cbd-ai-label">
                  AI MATCH
                </span>
              </div>

              <p className="cbd-description">
                Developers whose skills and experience match
                your project requirements.
              </p>

              {topDevelopers.length === 0 ? (

                <div className="cbd-empty">
                  No matched developer recommendations available.
                </div>

              ) : (

                topDevelopers.map((developer) => (

                  <div
                    className="cbd-match-card"
                    key={developer.id}
                  >

                    <div className="cbd-match-top">

                      <div className="cbd-developer-info">

                        <div className="cbd-avatar">
                          {developer.avatar}
                        </div>

                        <div>
                          <h4>{developer.name}</h4>
                          <span>{developer.experience}</span>
                        </div>

                      </div>

                      <div className="cbd-match-score">
                        {developer.match}%
                        <span>Match</span>
                      </div>

                    </div>

                    <div className="cbd-skills">
                      {developer.skills.map((skill) => (
                        <span key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="cbd-match-footer">

                      <span>
                        ★ {developer.rating}/5 Rating
                      </span>

                      <button
                        onClick={() =>
                          onViewDeveloper?.(developer)
                        }
                      >
                        View Profile →
                      </button>

                    </div>

                  </div>

                ))

              )}

            </div>
          )}

          {/* FOOTER */}
          <div className="cbd-footer">
            <p>
              Compare bids, proposals and developer profiles
              before awarding your project.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ClientBiddingDrawer;
