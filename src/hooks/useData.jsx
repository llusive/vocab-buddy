import { useEffect, useReducer } from "react";

export function useData(url) {
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: false,
    error: "",
  });

  useEffect(() => {
    if (!url) {
      return;
    }

    // Cancel the request when the URL changes or the component unmounts
    const controller = new AbortController();

    // Clear previous data and show loading for the new request
    dispatch({ type: "FETCH_START" });

    const fetchData = async () => {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to fetch data.",
          );
        }

        dispatch({ type: "FETCH_SUCCESS", payload: result });
      } catch (error) {
        // Ignore cancellation errors from AbortController
        if (error.name !== "AbortError") {
          dispatch({ type: "FETCH_ERROR", payload: error.message });
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [url]);

  return state;
}

function reducer(data, action) {
  switch (action.type) {
    case "FETCH_START":
      return { data: null, loading: true, error: "" };
    case "FETCH_SUCCESS":
      return { data: action.payload, loading: false, error: "" };
    case "FETCH_ERROR":
      return { data: null, loading: false, error: action.payload };
    default:
      return data;
  }
}
