import { useState, useCallback, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useParams,
  useNavigate,
} from "react-router-dom";
import { ThemeProvider } from "styled-components";
import styled from "styled-components";
import JSZip from "jszip";
import { saveAs } from "file-saver";

import type { Pet } from "./types";
import {
  theme,
  GlobalStyle,
  SelectionProvider,
  usePets,
  useSelection,
} from "./hooks";
import { Navbar, PetCard, Toolbar, Pagination } from "./components";

// --- Gallery Page ("/") ---

function Gallery() {
  const {
    pets,
    allSorted,
    loading,
    error,
    isEmpty,
    totalCount,
    page,
    totalPages,
    search,
    sort,
    setSearch,
    setSort,
    goToPage,
    refetch,
  } = usePets();
  const { selected } = useSelection();
  const [downloading, setDownloading] = useState(false);

  // Fetch every selected image as a blob, pack into a ZIP, trigger download
  const handleDownload = useCallback(async () => {
    if (!selected.size) return;
    setDownloading(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("pawfolio")!;
      await Promise.all(
        Array.from(selected).map(async (url, i) => {
          const blob = await fetch(url).then((r) => r.blob());
          folder.file(`pet-${i + 1}.${blob.type.split("/")[1] || "jpg"}`, blob);
        }),
      );
      saveAs(await zip.generateAsync({ type: "blob" }), "pawfolio-pets.zip");
    } catch (e) {
      console.error("Download failed", e);
    } finally {
      setDownloading(false);
    }
  }, [selected]);

  return (
    <Page>
      <Header>
        <H1>Pet Gallery</H1>
        <Sub>Discover your next companion</Sub>
      </Header>

      <Toolbar
        totalCount={totalCount}
        allUrls={allSorted.map((p) => p.url)}
        search={search}
        sort={sort}
        onSearch={setSearch}
        onSort={setSort}
        onDownload={handleDownload}
        downloading={downloading}
      />

      {loading && <Status>Loading adorable pets…</Status>}
      {error && (
        <ErrorBox>
          <p>😿 {error}</p>
          <RetryBtn onClick={refetch}>Retry</RetryBtn>
        </ErrorBox>
      )}
      {isEmpty && <Status>The shelter is empty! 🐾</Status>}
      {!loading && !error && totalCount === 0 && !isEmpty && (
        <Status>No results for "{search}"</Status>
      )}

      {!loading && !error && pets.length > 0 && (
        <>
          {/* Responsive grid: 1 col mobile → 2 tablet → 4 desktop */}
          <Grid>
            {pets.map((pet, i) => (
              <PetCard key={pet.url} pet={pet} index={i} />
            ))}
          </Grid>
          <Pagination page={page} totalPages={totalPages} goTo={goToPage} />
        </>
      )}
    </Page>
  );
}

const Page = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px 64px;
`;
const Header = styled.section`
  padding: 48px 0 4px;
`;
const H1 = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2.2rem, 5vw, 3.8rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
`;
const Sub = styled.p`
  margin-top: 8px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-style: italic;
`;
const Grid = styled.div`
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
  @media (min-width: 600px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (min-width: 1100px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;
const Status = styled.p`
  padding: 80px 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 1.1rem;
`;
const ErrorBox = styled.div`
  padding: 48px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.radii.lg};
  color: ${({ theme }) => theme.colors.error};
`;
const RetryBtn = styled.button`
  padding: 9px 22px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.error};
  color: #fff;
  font-weight: 600;
  &:hover {
    opacity: 0.85;
  }
`;

// --- Pet Detail Page ("/pets/:id") ---
function fmtDateLong(d: string) {
  try {
    return new Date(d).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return d;
  }
}

function PetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toggle, isSelected } = useSelection();

  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const url = id ? decodeURIComponent(id) : "";

  // Re-fetch the full list and find the matching pet by its image URL
  useEffect(() => {
    fetch("https://eulerity-hackathon.appspot.com/pets")
      .then((r) => r.json())
      .then((data: Pet[]) => {
        setPet(data.find((p) => p.url === url) ?? null);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [url]);

  if (loading) return <DC>Loading…</DC>;
  if (error || !pet)
    return (
      <DC>
        <p>Pet not found 🐾</p>
        <BackBtn onClick={() => navigate("/")}>Back</BackBtn>
      </DC>
    );

  const selected = isSelected(pet.url);

  return (
    <DP>
      <BackBtn onClick={() => navigate(-1)}>← Back</BackBtn>
      <DCard>
        <DImg>
          <img src={pet.url} alt={pet.title} />
          {selected && <SelBadge>✓ Selected</SelBadge>}
        </DImg>
        <DInfo>
          <DName>{pet.title}</DName>
          <DDate>{fmtDateLong(pet.created)}</DDate>
          <DHr />
          <DLabel>About</DLabel>
          <DDesc>{pet.description}</DDesc>
          <DHr />
          <DLabel>Image URL</DLabel>
          <DUrl>{pet.url}</DUrl>
          <DActions>
            <ToggleBtn $sel={selected} onClick={() => toggle(pet.url)}>
              {selected ? "✓ Deselect" : "+ Select for Download"}
            </ToggleBtn>
            <DlLink href={pet.url} download target="_blank" rel="noreferrer">
              ⬇ Download Image
            </DlLink>
          </DActions>
        </DInfo>
      </DCard>
    </DP>
  );
}

const DP = styled.main`
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px 24px 80px;
`;
const DC = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 20px;
  color: ${({ theme }) => theme.colors.textMuted};
`;
const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.875rem;
  margin-bottom: 24px;
  transition: all ${({ theme }) => theme.transitions.fast};
  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
`;
const DCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr;
  @media (min-width: 680px) {
    grid-template-columns: 1fr 1fr;
  }
`;
const DImg = styled.div`
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
const SelBadge = styled.div`
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 5px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.bg};
  font-weight: 700;
  font-size: 0.8rem;
`;
const DInfo = styled.div`
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
const DName = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.9rem;
  font-weight: 700;
  line-height: 1.2;
`;
const DDate = styled.p`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textDim};
`;
const DHr = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  margin: 2px 0;
`;
const DLabel = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.colors.accent};
`;
const DDesc = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.7;
`;
const DUrl = styled.p`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.7rem;
  color: ${({ theme }) => theme.colors.textDim};
  word-break: break-all;
`;
const DActions = styled.div`
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
const ToggleBtn = styled.button<{ $sel: boolean }>`
  padding: 11px 22px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid
    ${({ theme, $sel }) => ($sel ? theme.colors.accent : theme.colors.border)};
  background: ${({ theme, $sel }) =>
    $sel ? theme.colors.accentGlow : "transparent"};
  color: ${({ theme, $sel }) =>
    $sel ? theme.colors.accent : theme.colors.text};
  font-weight: 600;
  font-size: 0.9rem;
  transition: all ${({ theme }) => theme.transitions.fast};
  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accentGlow};
  }
`;
const DlLink = styled.a`
  display: block;
  padding: 11px 22px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.bg};
  font-weight: 600;
  font-size: 0.9rem;
  text-align: center;
  &:hover {
    opacity: 0.85;
  }
`;

// --- About Page ("/about") ---

const STACK = [
  ["React 18 + TypeScript", "UI with full type safety"],
  ["Vite", "Build tool & dev server"],
  ["styled-components", "CSS-in-JS with shared theme"],
  ["react-router-dom v6", "Client-side routing"],
  ["JSZip + file-saver", "In-browser ZIP download"],
];

function About() {
  return (
    <AP>
      <AH1>🐾 About Pawfolio</AH1>
      <ASub>
        An interactive pet gallery demonstrating React + TypeScript best
        practices.
      </ASub>
      <ASection>Tech Stack</ASection>
      <ATable>
        {STACK.map(([name, desc]) => (
          <ARow key={name}>
            <AName>{name}</AName>
            <ADesc>{desc}</ADesc>
          </ARow>
        ))}
      </ATable>
    </AP>
  );
}

const AP = styled.main`
  max-width: 780px;
  margin: 0 auto;
  padding: 52px 24px 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;
const AH1 = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 700;
  letter-spacing: -0.03em;
`;
const ASub = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 1rem;
  line-height: 1.75;
`;
const ASection = styled.h2`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.4rem;
  color: ${({ theme }) => theme.colors.accent};
  margin-top: 8px;
`;
const ATable = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
`;
const ARow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 18px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  &:last-child {
    border-bottom: none;
  }
`;
const AName = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.88rem;
  font-weight: 500;
`;
const ADesc = styled.span`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// --- 404 Page ---

function NotFound() {
  const navigate = useNavigate();
  return (
    <NF>
      <NFNum>404</NFNum>
      <NFMsg>Looks like this pup ran away 🐕</NFMsg>
      <NFBtn onClick={() => navigate("/")}>Back to Gallery</NFBtn>
    </NF>
  );
}

const NF = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  gap: 16px;
  text-align: center;
  padding: 24px;
`;
const NFNum = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(5rem, 15vw, 9rem);
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  opacity: 0.25;
  line-height: 1;
`;
const NFMsg = styled.p`
  font-size: 1.15rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;
const NFBtn = styled.button`
  padding: 11px 26px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.bg};
  font-weight: 600;
  &:hover {
    opacity: 0.85;
  }
`;

// --- Root ---

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <SelectionProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/pets/:id" element={<PetDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </SelectionProvider>
    </ThemeProvider>
  );
}
