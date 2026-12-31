import { useState, useEffect, useCallback } from 'react';
import { certificateService } from '../services/certificateService';

export const useMyCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await certificateService.getMyCertificates();
      setCertificates(data.data || []);
    } catch {
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { certificates, loading, refresh: load };
};
