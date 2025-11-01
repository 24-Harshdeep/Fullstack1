import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const ImageOverrideContext = createContext({});

export const ImageOverrideProvider = ({ children }) => {
  const [overrides, setOverrides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchOverrides = async () => {
      try {
        const res = await axios.get('/api/images/overrides');
        if (mounted && res.data && res.data.success) {
          setOverrides(res.data.data || []);
        }
      } catch (e) {
        console.warn('Failed to fetch image overrides:', e.message || e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchOverrides();
    return () => { mounted = false; };
  }, []);

  const lookup = (product) => {
    if (!product) return null;
    // Try match by id first
    const byId = overrides.find(o => o.by === 'id' && (o.identifier === product._id || o.identifier === product.id));
    if (byId && byId.image) return byId.image;

    // Match by exact name (case-insensitive)
    const byName = overrides.find(o => o.by !== 'id' && typeof o.identifier === 'string' && product.name && o.identifier.toLowerCase() === product.name.toLowerCase());
    if (byName && byName.image) return byName.image;

    return null;
  };

  return (
    <ImageOverrideContext.Provider value={{ overrides, lookup, loading }}>
      {children}
    </ImageOverrideContext.Provider>
  );
};

export const useImageOverrides = () => useContext(ImageOverrideContext);

export default ImageOverrideContext;
