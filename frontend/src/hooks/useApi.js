import { useState, useEffect, useCallback } from "react";
import api from "../services/api";

const useApi = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {
    dependencies = [],
    skip = false,
    method = "GET",
    initialData = null,
  } = options;

  const fetchData = useCallback(
    async (customUrl = url, customMethod = method) => {
      if (skip) return;

      try {
        setLoading(true);
        setError(null);

        let response;
        switch (customMethod.toUpperCase()) {
          case "GET":
            response = await api.get(customUrl);
            break;
          case "POST":
            response = await api.post(customUrl, options.body);
            break;
          case "PUT":
            response = await api.put(customUrl, options.body);
            break;
          case "DELETE":
            response = await api.delete(customUrl);
            break;
          default:
            throw new Error(`Unsupported method: ${customMethod}`);
        }

        setData(response.data);
        return response.data;
      } catch (err) {
        const errorMessage = err.response?.data?.error || err.message;
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [url, method, skip, JSON.stringify(options.body)]
  );

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const retry = useCallback(
    async (retryCount = 3, delay = 1000) => {
      for (let attempt = 1; attempt <= retryCount; attempt++) {
        try {
          return await fetchData();
        } catch (err) {
          if (attempt === retryCount) {
            setError(`Failed after ${retryCount} attempts: ${err.message}`);
            throw err;
          } else {
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
    },
    [fetchData]
  );

  const mutate = useCallback(async (newData) => {
    setData(newData);
  }, []);

  useEffect(() => {
    if (!skip) {
      fetchData();
    } else {
      setData(initialData);
      setLoading(false);
    }
  }, [fetchData, skip, initialData, ...dependencies]);

  return { data, loading, error, refetch, retry, mutate };
};

export default useApi;
