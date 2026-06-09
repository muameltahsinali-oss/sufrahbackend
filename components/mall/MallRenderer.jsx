"use client";

import React from "react";
import MallExperience from "./MallExperience";
import MallListExperience from "./MallListExperience";

export default function MallRenderer({ mall }) {
    const template = String(mall?.settings?.template || "mall-browse").toLowerCase();
    const useListLayout = template === "mall-list";

    return (
        <div className="mall-renderer">
            {useListLayout ? <MallListExperience mall={mall} /> : <MallExperience mall={mall} />}
        </div>
    );
}
