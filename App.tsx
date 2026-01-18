
import React, { useState, useRef } from 'react';
import { WantedDetails, GenerationResult } from './types';
import { generateWantedDetails } from './services/geminiService';
import * as htmlToImage from 'html-to-image';

const App: React.FC = () => {
  const [name, setName] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert("La photo est trop lourde mola ! (Max 8Mo)");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    try {
      const details = await generateWantedDetails(name, image || undefined);
      setResult({
        details,
        targetName: name,
        photoUrl: image || undefined
      });
    } catch (err) {
      alert("Problème de connexion. Vérifie ton internet !");
    } finally {
      setIsLoading(false);
    }
  };

  const getShareText = () => {
    const url = window.location.origin + window.location.pathname;
    return `*🚨 AVIS DE RECHERCHE AU KWAT 🚨*\n\nLe bandit *${result?.targetName.toUpperCase()}* a été démasqué ! 😂\n\nToi aussi viens créer la fiche de ton ami ici :\n👉 ${url}`;
  };

  const copyToClipboard = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      alert("Lien : " + url);
    }
  };

  const handleShareStatus = async () => {
    if (!posterRef.current || !result) return;
    
    setIsCapturing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const blob = await htmlToImage.toBlob(posterRef.current, {
        pixelRatio: 2,
        backgroundColor: '#f3e5ab',
        cacheBust: true,
      });

      if (!blob) throw new Error("Capture échouée");

      const file = new File([blob], `wanted-${result.targetName}.png`, { type: 'image/png' });
      const text = getShareText();
      const shareData = {
        files: [file],
        title: 'AVIS DE RECHERCHE',
        text: text,
      };

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share(shareData);
      } else {
        const link = document.createElement('a');
        link.download = `WANTED-${result.targetName}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
        
        alert("Image enregistrée ! Partage-la avec ce lien pour que tes amis jouent aussi.");
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank');
      }
    } catch (err: any) {
      console.error("Erreur partage:", err);
      alert("Fais une capture d'écran pour partager !");
    } finally {
      setIsCapturing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setName('');
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex flex-col items-center pb-12 overflow-x-hidden">
      <div className="w-full h-8 police-tape mb-6 shadow-lg"></div>

      <div className="max-w-md w-full px-6 flex flex-col items-center">
        <header className="text-center mb-8">
          <h1 className="wanted-header text-5xl font-black text-yellow-500 drop-shadow-lg uppercase italic">
            WANTED!
          </h1>
          <p className="text-white/40 text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
            Police Judiciaire du Kwat / Brigade Spéciale
          </p>
        </header>

        {!result ? (
          <div className="w-full space-y-6">
            <div className="bg-zinc-900 p-6 rounded-xl border border-white/10 shadow-2xl">
              <label className="block text-yellow-500 text-xs font-bold uppercase mb-2 italic">Nom du suspect</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Écris son nom ici..."
                className="w-full bg-black border-2 border-zinc-800 rounded-lg px-4 py-4 text-white placeholder-zinc-700 focus:outline-none focus:border-red-600 transition-all font-mono text-lg"
              />

              <div className="mt-6">
                <label className="block text-yellow-500 text-xs font-bold uppercase mb-2 italic">Sa photo (Preuve)</label>
                <label 
                  htmlFor="photo-upload"
                  className="w-full aspect-square bg-black border-2 border-dashed border-zinc-800 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-yellow-500/50 transition-all overflow-hidden relative active:bg-zinc-800"
                >
                  {image ? (
                    <img src={image} className="w-full h-full object-cover" alt="Suspect" />
                  ) : (
                    <div className="flex flex-col items-center p-4">
                      <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                        <svg className="w-8 h-8 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        </svg>
                      </div>
                      <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Toucher pour choisir</span>
                    </div>
                  )}
                </label>
                <input 
                  id="photo-upload"
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*"
                  className="hidden" 
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !name.trim()}
              className={`w-full py-5 rounded-xl text-xl font-black shadow-xl transition-all transform active:scale-95 flex items-center justify-center space-x-2 ${
                isLoading || !name.trim() ? 'bg-zinc-800 text-zinc-600' : 'bg-red-700 text-white border-b-4 border-red-900'
              }`}
            >
              {isLoading ? 'ENQUÊTE EN COURS...' : 'LANCER L\'AVIS DE RECHERCHE'}
            </button>
          </div>
        ) : (
          <div className="w-full space-y-6">
            <div id="capture-area" ref={posterRef} className="poster-texture w-full p-4 shadow-[0_20px_60px_rgba(0,0,0,0.8)] border-[12px] border-double border-[#3a2e1d] flex flex-col items-center text-center">
              <h2 className="wanted-header text-6xl font-black text-black border-b-4 border-black w-full pb-1 mb-4">WANTED</h2>
              
              <div className="w-48 h-48 bg-zinc-400 border-4 border-black mb-4 overflow-hidden shadow-inner grayscale contrast-125">
                {result.photoUrl ? (
                   <img src={result.photoUrl} className="w-full h-full object-cover" alt="Suspect" crossOrigin="anonymous" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl">👤</div>
                )}
              </div>

              <div className="space-y-3 w-full px-1">
                <div>
                  <p className="text-[10px] font-bold uppercase text-red-800">Nom du bandit</p>
                  <p className="marker-font text-3xl leading-none text-black mt-1">{result.targetName.toUpperCase()}</p>
                  <p className="text-[11px] italic font-bold text-black/60">Alias: {result.details.alias}</p>
                </div>

                <div className="border-t border-b border-black/20 py-2">
                  <p className="text-[10px] font-bold uppercase text-red-800">Crime de Kwat</p>
                  <p className="text-sm font-bold text-black uppercase leading-tight mt-1">{result.details.crime}</p>
                </div>

                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 text-left">
                    <p className="text-[9px] font-bold uppercase text-red-800">Dernier Kwat</p>
                    <p className="text-[10px] font-black text-black uppercase">{result.details.lastSeen}</p>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-[9px] font-bold uppercase text-red-800">Prime</p>
                    <p className="text-[10px] font-black text-black uppercase">{result.details.reward}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-[10px] font-bold uppercase text-red-800">Niveau de Danger</p>
                  <p className="text-[10px] font-bold text-black uppercase bg-yellow-400 inline-block px-2 py-0.5 border border-black">{result.details.dangerLevel}</p>
                </div>
              </div>

              <div className="mt-6 self-end">
                <div className="brice-stamp">SCELLÉ AU KWAT</div>
              </div>
            </div>

            <div className="text-center py-2">
                <p className="text-yellow-500 text-xs font-bold uppercase animate-pulse">👇 Balance ça en statut pour rire !</p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleShareStatus}
                disabled={isCapturing}
                className="w-full py-5 bg-[#25D366] text-white rounded-xl font-black text-xl shadow-xl flex items-center justify-center space-x-3 transform active:scale-95 transition-all border-b-4 border-green-800"
              >
                {isCapturing ? (
                   <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    <span>BALANCER EN STATUT</span>
                  </>
                )}
              </button>

              <button
                onClick={copyToClipboard}
                className="w-full py-3 bg-zinc-800 text-zinc-300 rounded-lg font-bold text-sm flex items-center justify-center space-x-2 border border-zinc-700 active:bg-zinc-700 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                <span>{copySuccess ? 'LIEN COPIÉ !' : 'COPIER LE LIEN DU JEU'}</span>
              </button>

              <button
                onClick={reset}
                className="w-full py-4 text-zinc-500 font-bold hover:text-white transition-all text-xs uppercase tracking-[0.2em] mt-2"
              >
                ← TRAQUER UN AUTRE BANDIT
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="mt-auto py-12 text-center opacity-30 text-[9px] uppercase tracking-[0.2em] text-white">
        Brigade du Kongossa • Cameroun 2024 • Brice Soft
      </footer>
    </div>
  );
};

export default App;
