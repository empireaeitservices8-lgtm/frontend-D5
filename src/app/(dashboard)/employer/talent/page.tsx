"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  BadgeCheck,
  Bookmark,
  Send,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  UserRound,
  FolderOpen,
  Star,
  Pencil,
  Trash2,
  Play,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import {
  employerService,
  type EmployerJobDto,
} from "@/services/employerService";
import { messageService } from "@/services/messageService";
import { ApiError } from "@/lib/api";

type TalentSearchResult = Awaited<
  ReturnType<typeof employerService.searchTalent>
>;
type TalentCandidate = TalentSearchResult["items"][number];
type TalentProfile = Awaited<
  ReturnType<typeof employerService.getTalentProfile>
>;
type SavedSearchItem = Awaited<
  ReturnType<typeof employerService.listSavedSearches>
>[number];

export default function EmployerTalentSearchPage() {
  const router = useRouter();
  const [items, setItems] = useState<TalentCandidate[]>([]);
  const [jobs, setJobs] = useState<EmployerJobDto[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>([]);

  // Search filters & pagination
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [qualification, setQualification] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState("");
  const [minRatingFour, setMinRatingFour] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openToWorkOnly, setOpenToWorkOnly] = useState(false);
  const [sort, setSort] = useState("VERIFIED_FIRST");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [historyHydrated, setHistoryHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [needsPlan, setNeedsPlan] = useState(false);

  // Saved search UI
  const [saveSearchName, setSaveSearchName] = useState("");
  const [savingSearch, setSavingSearch] = useState(false);
  const [editingSearchId, setEditingSearchId] = useState<string | null>(null);
  const [editingSearchName, setEditingSearchName] = useState("");

  // Profile modal state
  const [profileTarget, setProfileTarget] = useState<TalentProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Invitation modal state
  const [inviteTarget, setInviteTarget] = useState<{
    id: string;
    fullName: string;
  } | null>(null);
  const [inviteJobId, setInviteJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      setSearch(sp.get("search") || "");
      setSpecialty(sp.get("specialty") || "");
      setQualification(sp.get("qualification") || "");
      setMinExperience(sp.get("minExperience") || "");
      setLocation(sp.get("location") || "");
      setAvailability(sp.get("availability") || "");
      setMinRatingFour(sp.get("minRating") === "4");
      setVerifiedOnly(sp.get("verifiedOnly") === "true");
      setOpenToWorkOnly(sp.get("openToWorkOnly") === "true");
      setSort(sp.get("sort") || "VERIFIED_FIRST");
      const p = Number(sp.get("page") || "1");
      setPage(Number.isFinite(p) && p >= 1 ? p : 1);
      setHistoryHydrated(true);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    if (!historyHydrated) return;
    const id = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (specialty.trim()) params.set("specialty", specialty.trim());
      if (qualification.trim()) params.set("qualification", qualification.trim());
      if (minExperience.trim()) params.set("minExperience", minExperience.trim());
      if (location.trim()) params.set("location", location.trim());
      if (availability.trim()) params.set("availability", availability.trim());
      if (minRatingFour) params.set("minRating", "4");
      if (verifiedOnly) params.set("verifiedOnly", "true");
      if (openToWorkOnly) params.set("openToWorkOnly", "true");
      if (sort && sort !== "VERIFIED_FIRST") params.set("sort", sort);
      if (page > 1) params.set("page", String(page));
      const qs = params.toString();
      const targetUrl = qs ? `/employer/talent?${qs}` : "/employer/talent";
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (targetUrl !== currentUrl) {
        window.history.pushState(null, "", targetUrl);
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [
    historyHydrated,
    search,
    specialty,
    qualification,
    minExperience,
    location,
    availability,
    minRatingFour,
    verifiedOnly,
    openToWorkOnly,
    sort,
    page,
  ]);

  const loadSavedSearches = useCallback(async () => {
    try {
      const rows = await employerService.listSavedSearches();
      setSavedSearches(rows);
    } catch {
      // Saved search list requires Talent Search entitlement; handled by main banner
    }
  }, []);

  const loadTalent = useCallback(async () => {
    if (!historyHydrated) return;
    try {
      setLoading(true);
      setNeedsPlan(false);
      setError("");
      const minExpNum =
        minExperience.trim() !== "" ? Number(minExperience) : undefined;
      const [res, jobsRes] = await Promise.all([
        employerService.searchTalent({
          search: search.trim() || undefined,
          specialty: specialty.trim() || undefined,
          qualification: qualification.trim() || undefined,
          minExperience:
            minExpNum !== undefined && !Number.isNaN(minExpNum)
              ? minExpNum
              : undefined,
          location: location.trim() || undefined,
          availability: availability.trim() || undefined,
          minRating: minRatingFour ? 4 : undefined,
          verifiedOnly,
          openToWorkOnly,
          sort,
          page,
          limit: 12,
        }),
        employerService.listJobs({ status: "PUBLISHED", limit: 50 }),
      ]);
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages || 1));
      setJobs(jobsRes.jobs);
      if (jobsRes.jobs.length > 0 && !inviteJobId) {
        setInviteJobId(jobsRes.jobs[0].id);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setNeedsPlan(true);
      }
      setError(
        err instanceof Error ? err.message : "Unable to search talent."
      );
    } finally {
      setLoading(false);
    }
  }, [
    historyHydrated,
    search,
    specialty,
    qualification,
    minExperience,
    location,
    availability,
    minRatingFour,
    verifiedOnly,
    openToWorkOnly,
    sort,
    page,
    inviteJobId,
  ]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadTalent();
      void loadSavedSearches();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadTalent, loadSavedSearches]);

  function resetAllFilters() {
    setSearch("");
    setSpecialty("");
    setQualification("");
    setMinExperience("");
    setLocation("");
    setAvailability("");
    setMinRatingFour(false);
    setVerifiedOnly(false);
    setOpenToWorkOnly(false);
    setSort("VERIFIED_FIRST");
    setPage(1);
  }

  function currentCriteriaObject(): Record<string, unknown> {
    const minExpNum =
      minExperience.trim() !== "" ? Number(minExperience) : undefined;
    return {
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(specialty.trim() ? { specialty: specialty.trim() } : {}),
      ...(qualification.trim() ? { qualification: qualification.trim() } : {}),
      ...(minExpNum !== undefined && !Number.isNaN(minExpNum)
        ? { minExperience: minExpNum }
        : {}),
      ...(location.trim() ? { location: location.trim() } : {}),
      ...(availability.trim() ? { availability: availability.trim() } : {}),
      ...(minRatingFour ? { minRating: 4 } : {}),
      ...(verifiedOnly ? { verifiedOnly: true } : {}),
      ...(openToWorkOnly ? { openToWorkOnly: true } : {}),
      sort,
    };
  }

  async function handleSaveSearch() {
    if (!saveSearchName.trim() || savingSearch) return;
    setSavingSearch(true);
    setError("");
    setMessage("");
    try {
      const created = await employerService.createSavedSearch({
        name: saveSearchName.trim(),
        criteria: currentCriteriaObject(),
      });
      setSavedSearches((prev) => [created, ...prev]);
      setSaveSearchName("");
      setMessage(`Saved search "${created.name}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save search filters."
      );
    } finally {
      setSavingSearch(false);
    }
  }

  async function handleRunSavedSearch(saved: SavedSearchItem) {
    const c = saved.criteria || {};
    setSearch(typeof c.search === "string" ? c.search : "");
    setSpecialty(typeof c.specialty === "string" ? c.specialty : "");
    setQualification(typeof c.qualification === "string" ? c.qualification : "");
    setMinExperience(
      c.minExperience !== undefined && c.minExperience !== null
        ? String(c.minExperience)
        : ""
    );
    setLocation(typeof c.location === "string" ? c.location : "");
    setAvailability(typeof c.availability === "string" ? c.availability : "");
    setMinRatingFour(Number(c.minRating || 0) >= 4);
    setVerifiedOnly(Boolean(c.verifiedOnly));
    setOpenToWorkOnly(Boolean(c.openToWorkOnly));
    setSort(typeof c.sort === "string" ? c.sort : "VERIFIED_FIRST");
    setPage(1);
    setMessage(`Applied saved search "${saved.name}".`);
    try {
      const executed = await employerService.executeSavedSearch(saved.id, {
        page: 1,
        limit: 12,
      });
      setItems(executed.items);
      setTotal(executed.total);
      setTotalPages(Math.max(1, executed.totalPages || 1));
    } catch {
      // Fall back to regular loadTalent trigger
    }
  }

  async function handleRenameSavedSearch(id: string) {
    if (!editingSearchName.trim()) return;
    setError("");
    try {
      const updated = await employerService.updateSavedSearch(id, {
        name: editingSearchName.trim(),
      });
      setSavedSearches((prev) =>
        prev.map((s) => (s.id === id ? updated : s))
      );
      setEditingSearchId(null);
      setEditingSearchName("");
      setMessage(`Renamed saved search to "${updated.name}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to rename saved search."
      );
    }
  }

  async function handleDeleteSavedSearch(id: string) {
    setError("");
    try {
      await employerService.deleteSavedSearch(id);
      setSavedSearches((prev) => prev.filter((s) => s.id !== id));
      setMessage("Saved search deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete saved search."
      );
    }
  }

  async function handleOpenProfile(jobSeekerId: string) {
    setLoadingProfile(true);
    setError("");
    try {
      const prof = await employerService.getTalentProfile(jobSeekerId);
      setProfileTarget(prof);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load candidate profile."
      );
    } finally {
      setLoadingProfile(false);
    }
  }

  async function toggleSave(candidate: {
    id: string;
    fullName: string;
    isSaved: boolean;
  }) {
    setError("");
    try {
      if (candidate.isSaved) {
        await employerService.removeSavedCandidate(candidate.id);
        setMessage(`${candidate.fullName} removed from saved candidates.`);
      } else {
        await employerService.saveCandidate(candidate.id);
        setMessage(`${candidate.fullName} saved to shortlist.`);
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === candidate.id ? { ...item, isSaved: !item.isSaved } : item
        )
      );
      setProfileTarget((prev) =>
        prev && prev.id === candidate.id
          ? { ...prev, isSaved: !prev.isSaved }
          : prev
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update saved status."
      );
    }
  }

  async function handleSendInvite() {
    if (!inviteTarget || !inviteJobId || !inviteMessage.trim() || sendingInvite)
      return;
    setSendingInvite(true);
    setError("");
    try {
      await employerService.sendInvitation({
        jobId: inviteJobId,
        jobSeekerId: inviteTarget.id,
        message: inviteMessage.trim(),
      });
      setInviteTarget(null);
      setInviteMessage("");
      setMessage(`Job invitation sent to ${inviteTarget.fullName}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send invitation."
      );
    } finally {
      setSendingInvite(false);
    }
  }

  async function handleStartChat(userId: string) {
    try {
      const convRes = await messageService.createConversation(
        { participantId: userId, type: "PROFESSIONAL" },
        "employer"
      );
      router.push(
        `/employer/messages?conversation=${encodeURIComponent(convRes.data.id)}`
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setNeedsPlan(true);
      }
      setError(
        err instanceof Error ? err.message : "Unable to open conversation."
      );
    }
  }

  const hasFilters = Boolean(
    search ||
      specialty ||
      qualification ||
      minExperience ||
      location ||
      availability ||
      minRatingFour ||
      verifiedOnly ||
      openToWorkOnly ||
      sort !== "VERIFIED_FIRST"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Talent Search
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search verified, discoverable healthcare professionals and save your
            recruitment queries.
          </p>
        </div>
        <Link
          href="/employer/saved-candidates"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-brand-dark hover:bg-slate-50"
        >
          <Bookmark size={14} className="text-emerald-700" />
          Saved Candidates
        </Link>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          {needsPlan && (
            <Link
              href="/employer/membership"
              className="rounded-lg bg-brand-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-secondary"
            >
              Upgrade to Business or Enterprise
            </Link>
          )}
        </div>
      )}

      {/* Search & Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name, skill, designation..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <input
            value={specialty}
            onChange={(e) => {
              setSpecialty(e.target.value);
              setPage(1);
            }}
            placeholder="Specialty (e.g. Cardiology, ICU)"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            value={qualification}
            onChange={(e) => {
              setQualification(e.target.value);
              setPage(1);
            }}
            placeholder="Qualification (e.g. MBBS, B.Sc Nursing)"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            placeholder="Location (city, state, country)"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            type="number"
            min={0}
            max={60}
            value={minExperience}
            onChange={(e) => {
              setMinExperience(e.target.value);
              setPage(1);
            }}
            placeholder="Min experience (years)"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            placeholder="Availability (e.g. Immediate)"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-emerald-700"
            />
            Verified credentials only
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={openToWorkOnly}
              onChange={(e) => {
                setOpenToWorkOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-emerald-700"
            />
            Open to work
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={minRatingFour}
              onChange={(e) => {
                setMinRatingFour(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-emerald-700"
            />
            <Star size={13} className="text-amber-500" />
            4★ & above
          </label>
          <div className="ml-auto flex items-center gap-3">
            <select
              aria-label="Sort candidates"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none"
            >
              <option value="VERIFIED_FIRST">Sort: Verified First</option>
              <option value="HIGHEST_RATED">Sort: Highest Rated</option>
              <option value="EXPERIENCE_DESC">Experience: High to Low</option>
              <option value="EXPERIENCE_ASC">Experience: Low to High</option>
              <option value="RECENT">Recently Updated</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-semibold text-brand-secondary hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Save Current Search */}
        {!needsPlan && (
          <div className="border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={saveSearchName}
                onChange={(e) => setSaveSearchName(e.target.value)}
                maxLength={150}
                placeholder="Save current filters as (e.g. Verified ICU Nurses Kochi)..."
                className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                disabled={!saveSearchName.trim() || savingSearch}
                onClick={() => void handleSaveSearch()}
                className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
              >
                {savingSearch ? "Saving..." : "Save Search"}
              </button>
            </div>

            {savedSearches.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {savedSearches.map((saved) => (
                  <div
                    key={saved.id}
                    className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs"
                  >
                    {editingSearchId === saved.id ? (
                      <>
                        <input
                          value={editingSearchName}
                          onChange={(e) => setEditingSearchName(e.target.value)}
                          className="w-32 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => void handleRenameSavedSearch(saved.id)}
                          className="font-semibold text-emerald-700"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSearchId(null)}
                          className="text-slate-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleRunSavedSearch(saved)}
                          className="inline-flex items-center gap-1 font-medium text-brand-dark hover:text-brand-secondary"
                          title="Run saved search"
                        >
                          <Play size={11} className="text-emerald-700" />
                          {saved.name}
                        </button>
                        <button
                          type="button"
                          aria-label={`Rename ${saved.name}`}
                          onClick={() => {
                            setEditingSearchId(saved.id);
                            setEditingSearchName(saved.name);
                          }}
                          className="ml-1 text-slate-400 hover:text-slate-700"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${saved.name}`}
                          onClick={() => void handleDeleteSavedSearch(saved.id)}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Searching healthcare talent...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No eligible verified candidates match your current filters.
        </div>
      ) : (
        <>
          <p className="text-xs text-slate-500">
            Showing {items.length} of {total} verified discoverable professionals
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((cand) => (
              <div
                key={cand.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleOpenProfile(cand.id)}
                          className="text-left text-lg font-semibold text-brand-dark hover:text-brand-secondary"
                        >
                          {cand.fullName}
                        </button>
                        {cand.isVerified && (
                          <BadgeCheck size={16} className="text-emerald-600" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600">
                        {cand.designation} · {cand.specialty}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cand.qualification} · {cand.experienceYears} yrs exp
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cand.location}
                        {cand.availability ? ` · ${cand.availability}` : ""}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                        <Star
                          size={12}
                          className={
                            (cand.reviewCount ?? 0) > 0
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                        {(cand.reviewCount ?? 0) > 0
                          ? `${Number(cand.rating ?? 0).toFixed(1)} (${cand.reviewCount} reviews)`
                          : "No reviews yet"}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={cand.isSaved ? "Unsave candidate" : "Save candidate"}
                      onClick={() => void toggleSave(cand)}
                      className={`rounded-lg border p-2 ${
                        cand.isSaved
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      <Bookmark
                        size={16}
                        className={cand.isSaved ? "fill-emerald-700" : ""}
                      />
                    </button>
                  </div>

                  {cand.summary && (
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-600">
                      {cand.summary}
                    </p>
                  )}

                  {cand.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cand.skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleOpenProfile(cand.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <UserRound size={13} />
                    View Profile
                  </button>
                  {cand.hasPublicPortfolio && (
                    <Link
                      href={`/professionals/${cand.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <FolderOpen size={13} />
                      Portfolio
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setInviteTarget({ id: cand.id, fullName: cand.fullName })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                  >
                    <Send size={13} />
                    Invite
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStartChat(cand.userId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <MessageCircle size={13} />
                    Message
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Candidate Profile Modal */}
      {(loadingProfile || profileTarget) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            {loadingProfile ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
                Loading candidate profile...
              </div>
            ) : (
              profileTarget && (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold text-brand-dark">
                          {profileTarget.fullName}
                        </h2>
                        {profileTarget.isVerified && (
                          <BadgeCheck size={18} className="text-emerald-600" />
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {profileTarget.designation} · {profileTarget.specialty} ·{" "}
                        {profileTarget.experienceYears} yrs
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {profileTarget.location}
                        {profileTarget.availability
                          ? ` · ${profileTarget.availability}`
                          : ""}
                        {" · "}
                        {(profileTarget.reviewCount ?? 0) > 0
                          ? `Rating ${Number(profileTarget.rating ?? 0).toFixed(1)}★ (${profileTarget.reviewCount})`
                          : "No reviews yet"}
                      </p>
                      {(profileTarget.email || profileTarget.phone) && (
                        <p className="mt-1 text-xs text-emerald-700">
                          {profileTarget.email}
                          {profileTarget.phone ? ` · ${profileTarget.phone}` : ""}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfileTarget(null)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {profileTarget.summary && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Professional Summary
                      </h3>
                      <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">
                        {profileTarget.summary}
                      </p>
                    </div>
                  )}

                  {profileTarget.education.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <GraduationCap size={14} /> Education
                      </h3>
                      <div className="mt-2 space-y-2">
                        {profileTarget.education.map((edu) => (
                          <div
                            key={edu.id}
                            className="rounded-xl bg-slate-50 p-3 text-xs"
                          >
                            <p className="font-semibold text-brand-dark">
                              {edu.degree}
                            </p>
                            <p className="text-slate-500">
                              {edu.institution} · {edu.graduationYear}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {profileTarget.workExperience.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <BriefcaseBusiness size={14} /> Experience
                      </h3>
                      <div className="mt-2 space-y-2">
                        {profileTarget.workExperience.map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl bg-slate-50 p-3 text-xs"
                          >
                            <p className="font-semibold text-brand-dark">
                              {w.designation} — {w.organization}
                            </p>
                            <p className="text-slate-500">
                              {w.startDate} – {w.currentlyWorking ? "Present" : w.endDate || "N/A"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {profileTarget.verifiedCredentials.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <ShieldCheck size={14} /> Verified Registrations & Licences
                      </h3>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {profileTarget.verifiedCredentials.map((cred) => (
                          <div
                            key={cred.id}
                            className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 text-xs"
                          >
                            <p className="font-semibold text-emerald-900">
                              {cred.title}
                            </p>
                            <p className="text-emerald-700">
                              {cred.issuingAuthority} · #{cred.registrationNumber}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                    {profileTarget.hasPublicPortfolio && (
                      <Link
                        href={`/professionals/${profileTarget.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800"
                      >
                        <FolderOpen size={14} />
                        Open Public Portfolio
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleSave(profileTarget)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      <Bookmark size={14} />
                      {profileTarget.isSaved ? "Remove Shortlist" : "Shortlist"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStartChat(profileTarget.userId)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      <MessageCircle size={14} />
                      Message
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInviteTarget({
                          id: profileTarget.id,
                          fullName: profileTarget.fullName,
                        });
                        setProfileTarget(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                    >
                      <Send size={14} />
                      Invite to Job
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Invite {inviteTarget.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-lg p-1 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Select Published Job *
                </label>
                <select
                  value={inviteJobId}
                  onChange={(e) => setInviteJobId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {jobs.length === 0 ? (
                    <option value="">No published jobs available</option>
                  ) : (
                    jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Personal Invitation Message *
                </label>
                <textarea
                  rows={4}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Share why their clinical background fits this role..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  !inviteJobId || !inviteMessage.trim() || sendingInvite
                }
                onClick={() => void handleSendInvite()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {sendingInvite ? "Sending..." : "Send Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
