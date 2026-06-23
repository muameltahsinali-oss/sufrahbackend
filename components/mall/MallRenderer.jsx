"use client";

import React from "react";
import MallExperience from "./MallExperience";
import MallListExperience from "./MallListExperience";
import MallQrTracker from "./MallQrTracker";
import MallPublicGraceBanner from "./MallPublicGraceBanner";

export default function MallRenderer({ mall, entrySource = null, embedded = false }) {
    const template = String(mall?.settings?.template || "mall-browse").toLowerCase();
    const useListLayout = template === "mall-list";
    const inGrace = mall?.billing_state === "grace";

    return (
        <div className={embedded ? "mall-renderer relative min-h-full" : "mall-renderer"}>
            {!embedded ? <MallQrTracker mallSlug={mall?.slug} entrySource={entrySource} /> : null}
            {inGrace ? <MallPublicGraceBanner graceEndsAt={mall?.grace_ends_at} /> : null}
            {useListLayout ? (
                <MallListExperience mall={mall} embedded={embedded} />
            ) : (
                <MallExperience mall={mall} embedded={embedded} />
            )}
        </div>
    );
}
