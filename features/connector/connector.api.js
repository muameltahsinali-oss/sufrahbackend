/**
 * Tawlah Integration Connector (TIC) — owner dashboard API.
 */

import { api } from "../../lib/api/apiClient";

function connectorBase() {
  return "/connector/v1";
}

export const connectorApi = {
  createPairingCode: (menuId, driver = "speedo") =>
    api.post(`${connectorBase()}/pairing-codes`, { menu_id: menuId, driver }),

  listInstallations: (menuId) =>
    api.get(`${connectorBase()}/menus/${encodeURIComponent(menuId)}/installations`),
};

export const TIC_MSI_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_TIC_MSI_URL ||
  "https://github.com/muameltahsinali-oss/tawlah-integration-connector/releases/latest/download/TawlahIntegrationConnector.msi";
