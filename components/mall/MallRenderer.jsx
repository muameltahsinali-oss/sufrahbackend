"use client";

import React from "react";
import MallExperience from "./MallExperience";

export default function MallRenderer({ mall }) {
    return (
        <div className="mall-renderer">
             <MallExperience mall={mall} />
        </div>
    );
}
