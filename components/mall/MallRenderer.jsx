"use client";

import React from "react";
import MallExperience from "./MallExperience";
import MallListExperience from "./MallListExperience";
import MallQrTracker from "./MallQrTracker";

export default function MallRenderer({ mall, entrySource = null }) {
    const template = String(mall?.settings?.template || "mall-browse").toLowerCase();
    const useListLayout = template === "mall-list";

    return (
        <div className="mall-renderer">
            <MallQrTracker mallSlug={mall?.slug} entrySource={entrySource} />
            {useListLayout ? <MallListExperience mall={mall} /> : <MallExperience mall={mall} />}
        </div>
    );
}
