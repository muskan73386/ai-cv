"use client";

import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteResumeButton({ resumeId }: { resumeId: string }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this resume?")) return;
        setLoading(true);
        await supabase.from("resumes").delete().eq("id", resumeId);
        router.refresh();
    };

    return (
        <button
            onClick={handleDelete}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
            title="Delete resume"
        >
            <Trash2 className="w-4 h-4" />
        </button>
    );
}
