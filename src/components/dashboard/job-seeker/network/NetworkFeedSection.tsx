"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Edit3,
  Flag,
  Heart,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Send,
  Share2,
  Trash2,
  X,
} from "lucide-react";

import { networkService } from "@/services/networkService";
import type {
  NetworkCommentDto,
  NetworkFeedScope,
  NetworkPostDto,
  NetworkReportReason,
  NetworkReportTargetType,
} from "@/types/network";

interface Props {
  groupId?: string;
  groupName?: string;
  canPostInGroup?: boolean;
  onJoinRequired?: () => void;
}

const REPORT_REASONS: Array<{ value: NetworkReportReason; label: string }> = [
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
  { value: "SPAM", label: "Spam or unsolicited promotion" },
  { value: "HARASSMENT", label: "Harassment or disrespect" },
  { value: "SCAM_OR_FRAUD", label: "Misleading medical claims / fraud" },
  { value: "IMPERSONATION", label: "Impersonation" },
  { value: "OTHER", label: "Other policy concern" },
];

function formatDateTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "HP";
}

export default function NetworkFeedSection({
  groupId,
  groupName,
  canPostInGroup = true,
  onJoinRequired,
}: Props) {
  const [scope, setScope] = useState<NetworkFeedScope>("CONNECTIONS");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [posts, setPosts] = useState<NetworkPostDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Composer state
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit post state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingPostContent, setEditingPostContent] = useState("");

  // Comments state keyed by postId
  const [openCommentsFor, setOpenCommentsFor] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, NetworkCommentDto[]>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  // Share modal
  const [shareTarget, setShareTarget] = useState<NetworkPostDto | null>(null);
  const [shareNote, setShareNote] = useState("");

  // Report modal
  const [reportTarget, setReportTarget] = useState<{
    type: NetworkReportTargetType;
    id: string;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState<NetworkReportReason>("INAPPROPRIATE_CONTENT");
  const [reportDesc, setReportDesc] = useState("");

  const loadFeed = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await networkService.getFeed({
        scope: groupId ? "ALL" : scope,
        groupId,
        page,
        limit: 8,
      });
      setPosts(res.data.items);
      setTotal(res.data.total);
      setTotalPages(Math.max(res.data.totalPages || 1, 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load professional feed.");
    } finally {
      setLoading(false);
    }
  }, [groupId, scope, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadFeed(), 0);
    return () => window.clearTimeout(id);
  }, [loadFeed]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError("");
    setFeedback("");
    try {
      await networkService.createPost({
        content: content.trim(),
        groupId,
        image: imageFile,
      });
      setContent("");
      setImageFile(null);
      setPage(1);
      setFeedback(groupId ? `Post published to ${groupName ?? "group"}.` : "Post shared with your network.");
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to publish post.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSavePostEdit(postId: string) {
    if (!editingPostContent.trim()) return;
    setError("");
    try {
      await networkService.updatePost(postId, editingPostContent.trim());
      setEditingPostId(null);
      setEditingPostContent("");
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update post.");
    }
  }

  async function handleDeletePost(postId: string) {
    if (!window.confirm("Delete this post permanently?")) return;
    setError("");
    try {
      await networkService.deletePost(postId);
      setFeedback("Post deleted.");
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete post.");
    }
  }

  async function handleToggleLike(postId: string) {
    setError("");
    try {
      const res = await networkService.toggleLike(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLikedByMe: res.data.liked, likeCount: res.data.likeCount }
            : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update reaction.");
    }
  }

  async function toggleComments(post: NetworkPostDto) {
    const nextOpen = !openCommentsFor[post.id];
    setOpenCommentsFor((prev) => ({ ...prev, [post.id]: nextOpen }));
    if (nextOpen && !commentsByPost[post.id]) {
      try {
        const res = await networkService.getComments(post.id);
        setCommentsByPost((prev) => ({ ...prev, [post.id]: res.data }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load comments.");
      }
    }
  }

  async function handleCreateComment(postId: string) {
    const text = (commentInputs[postId] ?? "").trim();
    if (!text) return;
    setError("");
    try {
      const res = await networkService.createComment(postId, text);
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
      const listRes = await networkService.getComments(postId);
      setCommentsByPost((prev) => ({ ...prev, [postId]: listRes.data }));
      setOpenCommentsFor((prev) => ({ ...prev, [postId]: true }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                commentCount: p.commentCount + 1,
                commentsPreview: [...p.commentsPreview.slice(-2), res.data],
              }
            : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add comment.");
    }
  }

  async function handleSaveCommentEdit(postId: string, commentId: string) {
    if (!editingCommentText.trim()) return;
    setError("");
    try {
      await networkService.updateComment(commentId, editingCommentText.trim());
      setEditingCommentId(null);
      setEditingCommentText("");
      const listRes = await networkService.getComments(postId);
      setCommentsByPost((prev) => ({ ...prev, [postId]: listRes.data }));
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to edit comment.");
    }
  }

  async function handleDeleteComment(postId: string, commentId: string) {
    if (!window.confirm("Delete this comment?")) return;
    setError("");
    try {
      await networkService.deleteComment(commentId);
      const listRes = await networkService.getComments(postId);
      setCommentsByPost((prev) => ({ ...prev, [postId]: listRes.data }));
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete comment.");
    }
  }

  async function handleShareSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shareTarget) return;
    setError("");
    try {
      await networkService.sharePost(shareTarget.id, {
        content: shareNote.trim() || undefined,
        groupId,
      });
      setShareTarget(null);
      setShareNote("");
      setFeedback("Post shared to your network.");
      await loadFeed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to share post.");
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reportTarget) return;
    setError("");
    try {
      await networkService.reportContent({
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        reason: reportReason,
        description: reportDesc.trim() || undefined,
      });
      setReportTarget(null);
      setReportDesc("");
      setFeedback("Thank you. Content has been flagged for moderation review.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit report.");
    }
  }

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback("")} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Composer */}
      {canPostInGroup ? (
        <form
          onSubmit={handleCreatePost}
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-brand-dark">
              {groupId ? `Post in ${groupName ?? "Specialty Group"}` : "Share a Clinical Update or Insight"}
            </h3>
            <span className="text-[11px] text-slate-400">
              Verified professionals only · Do not share patient PII
            </span>
          </div>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={3000}
            placeholder="Share medical insights, case learnings (without patient identifiers), career milestones, or questions..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
              <ImageIcon size={15} className="text-brand-secondary" />
              <span>{imageFile ? imageFile.name : "Attach Image (JPG/PNG/WebP)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {imageFile && (
              <button
                type="button"
                onClick={() => setImageFile(null)}
                className="text-xs text-red-600 hover:underline"
              >
                Remove image
              </button>
            )}
            <button
              type="submit"
              disabled={submitting || content.trim().length < 2}
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Publish Post
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs text-amber-900">
          <span>Join this specialty group to publish posts and join member discussions.</span>
          {onJoinRequired && (
            <button
              type="button"
              onClick={onJoinRequired}
              className="rounded-xl bg-brand-primary px-4 py-2 font-semibold text-white"
            >
              Join Group to Post
            </button>
          )}
        </div>
      )}

      {/* Feed Policy Toggle */}
      {!groupId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setScope("CONNECTIONS");
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                scope === "CONNECTIONS"
                  ? "bg-emerald-50 text-brand-primary"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Connections & My Network
            </button>
            <button
              type="button"
              onClick={() => {
                setScope("ALL");
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                scope === "ALL"
                  ? "bg-emerald-50 text-brand-primary"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              All Verified Professionals
            </button>
          </div>
          <span className="text-xs text-slate-500">{total} posts</span>
        </div>
      )}

      {/* Feed List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-brand-secondary" />
          Loading feed...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-brand-dark">No posts to display yet</p>
          <p className="mt-2 text-xs text-slate-500">
            {groupId
              ? "Be the first verified member to start a discussion in this specialty group."
              : "Connect with healthcare professionals or switch to All Verified Professionals to see community updates."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const commentList = openCommentsFor[post.id]
              ? commentsByPost[post.id] ?? post.commentsPreview
              : [];

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                {/* Author Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {post.author.profileImage ? (
                      <img
                        src={post.author.profileImage}
                        alt={post.author.fullName}
                        className="h-11 w-11 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-brand-primary">
                        {getInitials(post.author.fullName)}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/professionals/${post.author.id}`}
                          className="text-sm font-semibold text-brand-dark hover:text-brand-secondary"
                        >
                          {post.author.fullName}
                        </Link>
                        {post.author.isVerified && (
                          <BadgeCheck
                            size={15}
                            className="text-emerald-600"
                            aria-label="Verified professional"
                          />
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {post.author.designation}
                        {post.group ? ` · in ${post.group.name}` : ""}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDateTime(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {post.isOwnPost ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(post.id);
                            setEditingPostContent(post.content);
                          }}
                          title="Edit post"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post.id)}
                          title="Delete post"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            type: "POST",
                            id: post.id,
                            label: post.author.fullName,
                          })
                        }
                        title="Report post"
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Flag size={13} />
                        Report
                      </button>
                    )}
                  </div>
                </div>

                {/* Body */}
                {editingPostId === post.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={editingPostContent}
                      onChange={(e) => setEditingPostContent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSavePostEdit(post.id)}
                        className="rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPostId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                    {post.content}
                  </p>
                )}

                {post.imageUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                    <img
                      src={post.imageUrl}
                      alt="Network post attachment"
                      className="max-h-96 w-full object-contain"
                    />
                  </div>
                )}

                {/* Shared original post preview */}
                {post.sharedFrom && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-dark">
                      <span>{post.sharedFrom.authorName}</span>
                      {post.sharedFrom.authorVerified && (
                        <BadgeCheck size={14} className="text-emerald-600" />
                      )}
                      <span className="font-normal text-slate-500">
                        · {post.sharedFrom.authorDesignation}
                      </span>
                    </div>
                    <p className="text-xs leading-6 text-slate-600 whitespace-pre-line">
                      {post.sharedFrom.content}
                    </p>
                    {post.sharedFrom.imageUrl && (
                      <img
                        src={post.sharedFrom.imageUrl}
                        alt="Shared post attachment"
                        className="max-h-64 rounded-lg object-contain"
                      />
                    )}
                  </div>
                )}

                {/* Action bar */}
                <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
                  <button
                    type="button"
                    onClick={() => void handleToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 ${
                      post.isLikedByMe
                        ? "bg-rose-50 text-rose-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <Heart size={15} className={post.isLikedByMe ? "fill-rose-600" : ""} />
                    <span>{post.likeCount} Like{post.likeCount === 1 ? "" : "s"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleComments(post)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-slate-50"
                  >
                    <MessageSquare size={15} />
                    <span>
                      {post.commentCount} Comment{post.commentCount === 1 ? "" : "s"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShareTarget(post);
                      setShareNote("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-slate-50"
                  >
                    <Share2 size={15} />
                    <span>{post.shareCount} Share</span>
                  </button>
                </div>

                {/* Comments Drawer */}
                {openCommentsFor[post.id] && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    {commentList.map((comment) => (
                      <div
                        key={comment.id}
                        className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-semibold text-brand-dark">
                            <span>{comment.author.fullName}</span>
                            {comment.author.isVerified && (
                              <BadgeCheck size={13} className="text-emerald-600" />
                            )}
                            <span className="font-normal text-slate-400">
                              · {formatDateTime(comment.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {comment.isOwnComment ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCommentId(comment.id);
                                    setEditingCommentText(comment.content);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 px-1"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteComment(post.id, comment.id)}
                                  className="text-red-500 hover:text-red-700 px-1"
                                >
                                  Delete
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setReportTarget({
                                    type: "COMMENT",
                                    id: comment.id,
                                    label: comment.author.fullName,
                                  })
                                }
                                className="text-slate-400 hover:text-red-600 px-1"
                              >
                                Report
                              </button>
                            )}
                          </div>
                        </div>

                        {editingCommentId === comment.id ? (
                          <div className="flex gap-2 pt-1">
                            <input
                              value={editingCommentText}
                              onChange={(e) => setEditingCommentText(e.target.value)}
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => void handleSaveCommentEdit(post.id, comment.id)}
                              className="rounded-lg bg-brand-primary px-2.5 py-1 font-semibold text-white"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCommentId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="text-slate-700">{comment.content}</p>
                        )}
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <input
                        value={commentInputs[post.id] ?? ""}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder="Write a comment..."
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCreateComment(post.id)}
                        className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                      >
                        Comment
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs">
              <span className="text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      {shareTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleShareSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-brand-dark">
                Share Post to Network
              </h3>
              <button
                type="button"
                onClick={() => setShareTarget(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Sharing post by {shareTarget.author.fullName}
            </p>
            <textarea
              rows={3}
              value={shareNote}
              onChange={(e) => setShareNote(e.target.value)}
              placeholder="Add your perspective (optional)..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShareTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
              >
                Share Now
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleReportSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-brand-dark">
                Report {reportTarget.type === "POST" ? "Post" : "Comment"}
              </h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Reporting content from {reportTarget.label} for Admin moderation review.
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value as NetworkReportReason)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              placeholder="Optional context for moderators..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

