import React, { useState, useEffect, useMemo } from "react";
import Head from "next/head";
import Header from "@/components/Header";
import NoticeCard from "@/components/NoticeCard";
import NoticeModal from "@/components/NoticeModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

export default function Home() {
  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");

  // Modal & Action States
  const [activeModal, setActiveModal] = useState(null); // null | 'create' | 'edit'
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [noticeToDelete, setNoticeToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Fetch notices on mount
  const fetchNotices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notices");
      if (!res.ok) {
        throw new Error(`Error: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      setNotices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load notices:", err);
      setError("Failed to load notices from server. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // Filtered & Sorted Notices
  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.body?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || n.category === selectedCategory;

      const matchesPriority =
        selectedPriority === "All" ||
        n.priority?.toLowerCase() === selectedPriority.toLowerCase();

      return matchesSearch && matchesCategory && matchesPriority;
    });
  }, [notices, searchQuery, selectedCategory, selectedPriority]);

  // Handle Open Create Modal
  const handleOpenCreate = () => {
    setSelectedNotice(null);
    setActiveModal("create");
  };

  // Handle Open Edit Modal
  const handleOpenEdit = (notice) => {
    setSelectedNotice(notice);
    setActiveModal("edit");
  };

  // Handle Close Modal
  const handleCloseModal = () => {
    setActiveModal(null);
    setSelectedNotice(null);
  };

  // Handle Form Submission (Create or Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (activeModal === "create") {
        const res = await fetch("/api/notices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to create notice");
        }
        const createdNotice = await res.json();
        setNotices((prev) => [createdNotice, ...prev]);
        showToast("Notice created successfully!");
      } else if (activeModal === "edit" && selectedNotice) {
        const updatedPayload = { ...formData, id: selectedNotice.id };
        const res = await fetch("/api/notices", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedPayload),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to update notice");
        }
        const updatedNotice = await res.json();
        setNotices((prev) =>
          prev.map((n) => (n.id === selectedNotice.id ? { ...n, ...updatedNotice } : n))
        );
        showToast("Notice updated successfully!");
      }
      handleCloseModal();
    } catch (err) {
      console.error("Submission error:", err);
      showToast(err.message || "An error occurred while saving.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Open Delete Modal
  const handleOpenDelete = (notice) => {
    setNoticeToDelete(notice);
    setIsDeleteModalOpen(true);
  };

  // Handle Close Delete Modal
  const handleCloseDelete = () => {
    setIsDeleteModalOpen(false);
    setNoticeToDelete(null);
  };

  // Handle Delete Confirm
  const handleDeleteConfirm = async (id) => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/notices", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete notice");
      }
      setNotices((prev) => prev.filter((n) => n.id !== id));
      showToast("Notice deleted successfully!");
      handleCloseDelete();
    } catch (err) {
      console.error("Delete error:", err);
      showToast(err.message || "An error occurred while deleting.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Stats
  const totalNoticesCount = notices.length;
  const highPriorityCount = notices.filter(
    (n) => n.priority?.toLowerCase() === "high" || n.priority?.toLowerCase() === "urgent"
  ).length;

  return (
    <>
      <Head>
        <title>Notice Board - Company Announcements</title>
        <meta
          name="description"
          content="A responsive notice board supporting full CRUD operations for company announcements and updates."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 transition-colors dark:bg-black dark:text-zinc-50">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 shadow-2xl animate-in slide-in-from-bottom-5 duration-300 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
            {toast.type === "success" ? (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </span>
            ) : (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/80 dark:text-red-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </span>
            )}
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {toast.message}
            </p>
          </div>
        )}

        {/* Header Navigation */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedPriority={selectedPriority}
          setSelectedPriority={setSelectedPriority}
          onOpenAddModal={handleOpenCreate}
        />

        {/* Main Content Area */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Dashboard Summary Banner */}
          <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-zinc-900 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8 relative overflow-hidden border border-indigo-500/20">
            <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
            <div className="absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
            
            <div className="relative z-10">
              <span className="mb-2 inline-block rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300 border border-indigo-400/30">
                Live Notice Board
              </span>
              <h2 className="text-2xl font-extrabold sm:text-3xl tracking-tight">
                Announcements & Updates
              </h2>
              <p className="mt-1 text-sm text-indigo-200/80 max-w-xl">
                Stay up to date with the latest company news, urgent alerts, and scheduled events across all departments.
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-4 border-t border-indigo-500/30 pt-4 sm:border-t-0 sm:pt-0 sm:border-l sm:pl-8">
              <div className="text-center sm:text-left">
                <p className="text-2xl font-black text-white sm:text-3xl">
                  {totalNoticesCount}
                </p>
                <p className="text-xs font-medium text-indigo-200/70">
                  Total Notices
                </p>
              </div>
              <div className="h-8 w-px bg-indigo-500/30 hidden sm:block" />
              <div className="text-center sm:text-left">
                <p className="text-2xl font-black text-red-400 sm:text-3xl">
                  {highPriorityCount}
                </p>
                <p className="text-xs font-medium text-indigo-200/70">
                  Urgent Priority
                </p>
              </div>
            </div>
          </div>

          {/* Active Filter Indicators */}
          {(searchQuery || selectedCategory !== "All" || selectedPriority !== "All") && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-indigo-50/50 p-3.5 border border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-900/40">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                <span>Active Filters:</span>
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-indigo-600 shadow-xs dark:bg-zinc-800 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Search: &ldquo;{searchQuery}&rdquo;
                  </span>
                )}
                {selectedCategory !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-indigo-600 shadow-xs dark:bg-zinc-800 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Category: {selectedCategory}
                  </span>
                )}
                {selectedPriority !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-indigo-600 shadow-xs dark:bg-zinc-800 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Priority: {selectedPriority}
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedPriority("All");
                }}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors flex items-center gap-1"
              >
                <span>Reset all filters</span>
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={fetchNotices}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-red-700 active:scale-95"
              >
                Retry
              </button>
            </div>
          )}

          {/* Notice Board Cards Grid */}
          {isLoading ? (
            /* Skeleton Loading Grid */
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="flex h-64 flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/60 animate-pulse"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div className="h-5 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-5 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                    <div className="mb-2 h-6 w-3/4 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    <div className="space-y-2">
                      <div className="h-4 w-full rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
                      <div className="h-4 w-5/6 rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
                      <div className="h-4 w-2/3 rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                    <div className="h-4 w-20 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    <div className="flex gap-2">
                      <div className="h-8 w-14 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-8 w-16 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredNotices.length > 0 ? (
            /* Active Notices Grid */
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredNotices.map((notice) => (
                <NoticeCard
                  key={notice.id}
                  notice={notice}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDelete}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white/50 py-20 px-4 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-400">
                <svg
                  className="h-8 w-8"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <h3 className="mb-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                No notices found
              </h3>
              <p className="mb-6 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                {searchQuery || selectedCategory !== "All" || selectedPriority !== "All"
                  ? "We couldn't find any notices matching your selected filters. Try broadening your search criteria."
                  : "The notice board is currently empty. Click below to publish your first announcement."}
              </p>
              {searchQuery || selectedCategory !== "All" || selectedPriority !== "All" ? (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                    setSelectedPriority("All");
                  }}
                  className="rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  Clear all filters
                </button>
              ) : (
                <button
                  onClick={handleOpenCreate}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-6 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Publish First Notice</span>
                </button>
              )}
            </div>
          )}
        </main>

        {/* Unified Add / Edit Modal */}
        <NoticeModal
          isOpen={activeModal !== null}
          onClose={handleCloseModal}
          onSubmit={handleFormSubmit}
          initialData={activeModal === "edit" ? selectedNotice : null}
          isSubmitting={isSubmitting}
        />

        {/* Deletion Confirmation Modal */}
        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseDelete}
          onConfirm={handleDeleteConfirm}
          notice={noticeToDelete}
          isDeleting={isDeleting}
        />
      </div>
    </>
  );
}

