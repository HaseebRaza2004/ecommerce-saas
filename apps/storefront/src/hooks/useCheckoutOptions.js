"use client";

import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export function useCheckoutOptions(country = "PK") {
  const normalizedCountry = String(country || "PK")
    .trim()
    .toUpperCase();
  const [state, setState] = useState({
    country: "",
    options: null,
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    apiRequest(API_ENDPOINTS.PAYMENTS.CHECKOUT_OPTIONS, {
      query: { country: normalizedCountry },
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ country: normalizedCountry, options: data, error: "" });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setState({
            country: normalizedCountry,
            options: null,
            error: err.message || "Could not load payment options.",
          });
        }
      });

    return () => controller.abort();
  }, [normalizedCountry]);

  const loading = state.country !== normalizedCountry;
  return {
    loading,
    options: loading ? null : state.options,
    error: loading ? "" : state.error,
  };
};