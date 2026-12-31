"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Tag, Check, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { StoreCategoryRecord } from "@/data/storeCatalog";

interface AdminCategoriesTabProps {
  categories: StoreCategoryRecord[];
  onRefresh: () => Promise<void>;
}

export default function AdminCategoriesTab({
  categories,
  onRefresh,
}: AdminCategoriesTabProps) {
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [presetSizesText, setPresetSizesText] = useState(
    "Single (60×90 in), Queen (90×108 in), King (108×108 in)"
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSubtitle("");
    setPresetSizesText("Single (60×90 in), Queen (90×108 in), King (108×108 in)");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    setSaving(true);
    setError(null);

    const payload = {
      name: name.trim(),
      subtitle: subtitle.trim(),
      presetSizes: presetSizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const res = await apiFetch(
        editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        "admin"
      );
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Failed to save category");
        return;
      }
      resetForm();
      await onRefresh();
    } catch {
      setError("Network error while saving category");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: StoreCategoryRecord) => {
    await apiFetch(
      `/api/admin/categories/${cat.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: cat.isActive === false }),
      },
      "admin"
    );
    await onRefresh();
  };

  const handleDelete = async (cat: StoreCategoryRecord) => {
    await apiFetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" }, "admin");
    await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Create / Edit Category Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white rounded-2xl border border-[#E5DDD0] p-5 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-[#29251F]">
              {editingId ? "Edit Category" : "Create New Category"}
            </h2>
            <p className="text-xs text-[#736B63] mt-0.5">
              Define product types &amp; their standard sizes.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="p-1.5 rounded-full hover:bg-[#FAF6F0] text-[#736B63] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
            Category Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Cushion Covers or Fitted Sheets"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:bg-white focus:border-[#541827]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
            Subtitle / Craft Note
          </label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g., Handblock Pure Cotton"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:bg-white focus:border-[#541827]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
            Preset Sizes (comma-separated)
          </label>
          <textarea
            rows={2}
            value={presetSizesText}
            onChange={(e) => setPresetSizesText(e.target.value)}
            placeholder="Single, Queen, King, Super King"
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs focus:outline-none focus:bg-white focus:border-[#541827]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? "Update Category" : "Create Category"}</span>
        </button>
      </form>

      {/* Categories List */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5DDD0] overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-[#E5DDD0] flex items-center justify-between">
          <span className="text-xs uppercase tracking-[0.18em] font-semibold text-[#736B63] flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#C28A42]" />
            <span>Store Categories ({categories.length})</span>
          </span>
        </div>

        <div className="divide-y divide-[#E5DDD0]">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base font-medium text-[#29251F]">{cat.name}</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF6F0] border border-[#E5DDD0] text-[#736B63]">
                    /{cat.slug}
                  </span>
                  {cat.isActive === false && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium">
                      Hidden
                    </span>
                  )}
                </div>
                {cat.subtitle && <p className="text-xs text-[#736B63]">{cat.subtitle}</p>}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(cat.presetSizes || []).map((s) => (
                    <span
                      key={s}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] text-[#4A4037]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium border cursor-pointer inline-flex items-center gap-1 ${
                    cat.isActive !== false
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-stone-100 border-stone-200 text-stone-600"
                  }`}
                >
                  <Check className="w-3 h-3" />
                  <span>{cat.isActive !== false ? "Active" : "Hidden"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                    setSubtitle(cat.subtitle || "");
                    setPresetSizesText((cat.presetSizes || []).join(", "));
                  }}
                  aria-label={`Edit ${cat.name}`}
                  className="p-2 rounded-full border border-[#E5DDD0] hover:border-[#541827] text-[#29251F] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="p-2 rounded-full border border-[#E5DDD0] hover:border-rose-300 text-stone-500 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
