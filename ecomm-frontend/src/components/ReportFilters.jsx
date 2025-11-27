import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import api from "../lib/api";

const schema = z.object({
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  status: z.string().optional(),
  region_id: z.string().optional(),
});

export default function ReportFilters({ onSubmit, loading, onReset }) {
  const { register, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
  });

  const [regions, setRegions] = useState([]);

  useEffect(() => {
    const loadRegions = async () => {
      try {
        const { data } = await api.get("/regions");
        setRegions(data);
      } catch (e) {
        console.error("Failed to load regions", e);
      }
    };
    loadRegions();
  }, []);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="
        w-full 
        rounded-2xl 
        border border-white/10 
        bg-black/30 
        backdrop-blur-xl 
        shadow-[0_12px_40px_rgba(0,0,0,0.55)]
        px-6 py-5
        flex flex-wrap 
        gap-5 
        items-end
      "
    >
      {/* DATE FROM */}
      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-300 mb-1 tracking-wide">
          Date From
        </label>
        <input
          type="date"
          {...register("date_from")}
          className="
            bg-slate-900/40 
            border border-white/10
            text-slate-100 
            rounded-lg
            px-3 py-2 
            text-sm
            focus:ring-2 
            focus:ring-red-500/60 
            focus:border-red-400/40 
            outline-none
          "
        />
      </div>

      {/* DATE TO */}
      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-300 mb-1 tracking-wide">
          Date To
        </label>
        <input
          type="date"
          {...register("date_to")}
          className="
            bg-slate-900/40 
            border border-white/10
            text-slate-100 
            rounded-lg
            px-3 py-2 
            text-sm
            focus:ring-2 
            focus:ring-red-500/60 
            focus:border-red-400/40 
            outline-none
          "
        />
      </div>

      {/* STATUS */}
      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-300 mb-1 tracking-wide">
          Status
        </label>
        <select
          {...register("status")}
          className="
            bg-slate-900/40 
            border border-white/10
            text-slate-100 
            rounded-lg
            px-3 py-2 
            text-sm
            focus:ring-2 
            focus:ring-red-500/60 
            focus:border-red-400/40 
            outline-none
          "
        >
          <option value="">Any</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* REGION */}
      <div className="flex flex-col min-w-[180px]">
        <label className="text-xs font-medium text-slate-300 mb-1 tracking-wide">
          Region
        </label>
        <select
          {...register("region_id")}
          className="
            bg-slate-900/40 
            border border-white/10
            text-slate-100 
            rounded-lg
            px-3 py-2 
            text-sm
            focus:ring-2 
            focus:ring-red-500/60 
            focus:border-red-400/40 
            outline-none
          "
        >
          <option value="">All Regions</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3 ml-auto">

        {/* PREVIEW BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="
            px-5 py-2 
            rounded-xl 
            bg-gradient-to-br from-red-600 to-red-500 
            text-white 
            font-semibold 
            text-sm
            shadow-[0_0_20px_rgba(255,0,0,0.35)]
            hover:shadow-[0_0_25px_rgba(255,0,0,0.55)]
            transition-all
            disabled:opacity-50
          "
        >
          {loading ? "Loading..." : "Preview"}
        </button>

        {/* RESET BUTTON */}
        <button
          type="button"
          onClick={() => {
            reset();
            onReset();
          }}
          className="
            px-5 py-2 
            rounded-xl 
            border border-white/20 
            text-slate-200 
            bg-white/5 
            hover:bg-white/10
            text-sm
            transition-all
          "
        >
          Reset
        </button>
      </div>
    </form>
  );
}
