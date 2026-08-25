import React, { useState } from 'react';

function App() {
  const [redMode, setRedMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [planetData, setPlanetData] = useState({
    name: "Alpha Centauri",
    distance: "4.37 ly",
    magnitude: "-0.27",
    facility: "N/A (Default HUD)"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to call NASA's Exoplanet Archive TAP API
  const fetchExoplanetData = async (e) => {
    if (e.key !== 'Enter' || !searchQuery.trim()) return;

    setLoading(true);
    setError(null);

    // SQL-like ADQL query formatted for a URL
    const adqlQuery = `select pl_name, sy_dist, sy_gmag, disc_facility from pscomppars where lower(pl_name)=lower('${searchQuery.trim()}')`;
    const url = `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${encodeURIComponent(adqlQuery)}&format=json`;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("NASA downlink unstable.");
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const planet = data[0];
        
        // Convert parsecs to light-years (1 pc ≈ 3.26 ly)
        const distLy = planet.sy_dist ? (planet.sy_dist * 3.262).toFixed(2) + ' ly' : 'Unknown';
        
        setPlanetData({
          name: planet.pl_name,
          distance: distLy,
          magnitude: planet.sy_gmag ? planet.sy_gmag.toFixed(2) : 'Unknown',
          facility: planet.disc_facility || 'Unknown'
        });
      } else {
        setError("Object not found in NASA Archive.");
      }
    } catch (err) {
      setError("Failed to connect to NASA catalog.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative h-screen w-screen overflow-hidden ${redMode ? 'text-red-600' : 'text-cyan-400'} bg-black font-mono`}>
      
      {/* 1. BACKGROUND CANVAS */}
      <div className="absolute inset-0 z-0 bg-neutral-950">
        <div className={`absolute top-1/2 left-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white] ${loading ? 'animate-ping' : 'animate-pulse'}`}></div>
      </div>

      {/* 2. HUD TOP BAR */}
      <header className={`absolute top-0 w-full p-4 flex justify-between items-center z-10 border-b ${redMode ? 'border-red-900/50' : 'border-cyan-900/50'} bg-black/40 backdrop-blur-md`}>
        <div>
          <p className="text-[10px] opacity-50 uppercase">TELEMETRY LINK</p>
          <p className="text-sm">{loading ? "FETCHING NASA REGISTRY..." : "ONLINE // TAP_PROTOCOL"}</p>
        </div>
        
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={fetchExoplanetData}
          placeholder="TYPE EXOPLANET & HIT ENTER..." 
          className="bg-transparent border border-current px-4 py-1 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-current w-80 text-center placeholder:opacity-40"
        />

        <button 
          onClick={() => setRedMode(!redMode)}
          className="px-3 py-1 border border-current text-xs rounded hover:bg-current hover:text-black transition-all"
        >
          {redMode ? 'DISABLE RED-MODE' : 'NIGHT VISION'}
        </button>
      </header>

      {/* 3. OBJECT DETAIL CARD */}
      <aside className={`absolute right-6 top-24 w-80 p-6 z-10 border ${redMode ? 'border-red-900' : 'border-cyan-900'} bg-black/60 backdrop-blur-xl rounded-lg`}>
        {error ? (
          <div className="text-red-500 text-xs text-center p-4 border border-dashed border-red-900 rounded">
            ⚠️ {error}
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold mb-2 tracking-wide truncate">{planetData.name}</h2>
            <hr className={`mb-4 ${redMode ? 'border-red-900' : 'border-cyan-900'}`} />
            <div className="space-y-3 text-xs">
              <div className="flex justify-between"><span>SYS DISTANCE</span><span className="font-bold">{planetData.distance}</span></div>
              <div className="flex justify-between"><span>MAGNITUDE (G)</span><span className="font-bold">{planetData.magnitude}</span></div>
              <div className="flex justify-between"><span>DISC. FACILITY</span><span className="font-bold text-right max-w-[140px] truncate">{planetData.facility}</span></div>
            </div>
          </>
        )}
        <button className="mt-6 w-full py-2 border border-current hover:bg-current hover:text-black text-xs transition-all uppercase tracking-wider">
          {loading ? "LOCKING TARGET..." : "CENTER VIEW"}
        </button>
      </aside>

      {/* 4. TIME CONTROLS */}
      <footer className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <div className={`flex gap-4 p-2 border ${redMode ? 'border-red-900' : 'border-cyan-900'} bg-black/80 rounded-full`}>
          <button className="px-3 py-1 hover:bg-white/10 rounded-full">◀</button>
          <button className="px-4 py-1 hover:bg-white/10 rounded-full font-bold">PAUSE</button>
          <button className="px-3 py-1 hover:bg-white/10 rounded-full">▶</button>
        </div>
        <span className="text-[10px] tracking-widest uppercase opacity-60">CATALOG: NASA EXOPLANET ARCHIVE</span>
      </footer>

    </div>
  );
}

export default App;