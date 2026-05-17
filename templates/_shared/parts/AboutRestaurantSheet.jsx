"use client";

import RestaurantProfileSheet from "./RestaurantProfileSheet";

export default function AboutRestaurantSheet({ open, onClose, menu, settings, templateId }) {
  return (
    <RestaurantProfileSheet
      open={open}
      onClose={onClose}
      menu={menu}
      settings={settings}
      templateId={templateId}
      mode="about"
    />
  );
}
