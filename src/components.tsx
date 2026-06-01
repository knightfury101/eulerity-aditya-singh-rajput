import { useCallback } from "react";
import styled, { css } from "styled-components";
import { NavLink, useNavigate } from "react-router-dom";
import type { Pet, SortOption } from "./types";
import { useSelection } from "./hooks";
import { useFileSize } from "./hooks";

// =============================================================================
// NAVBAR
// =============================================================================

export function Navbar() {
  const { count } = useSelection();

  return (
    <Nav>
      <NavInner>
        <Logo to="/">
          🐾 <LogoText>Pawfolio</LogoText>
        </Logo>

        <NavLinks>
          <NLink to="/" end>
            Gallery
          </NLink>
          <NLink to="/about">About</NLink>

          {/* This is hidden unless we select a single pet */}
          {count > 0 && <Badge to="/">{count} selected</Badge>}
        </NavLinks>
      </NavInner>
    </Nav>
  );
}

const Nav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(15, 14, 13, 0.85);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const NavInner = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const LogoText = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.4rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const NLink = styled(NavLink)`
  padding: 6px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface};
  }

  &.active {
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accentGlow};
  }
`;

const Badge = styled(NavLink)`
  padding: 6px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.bg};
  font-weight: 600;
  font-size: 0.8rem;
`;

// =============================================================================
// PET CARD
// =============================================================================

function formatDate(d: string): string {
  try {
    return new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return d;
  }
}

export function PetCard({ pet, index }: { pet: Pet; index: number }) {
  const { toggle, isSelected } = useSelection();
  const navigate = useNavigate();
  const selected = isSelected(pet.url);

  const onCheck = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggle(pet.url);
    },
    [pet.url, toggle],
  );

  const onCard = useCallback(
    () => navigate(`/pets/${encodeURIComponent(pet.url)}`),
    [navigate, pet.url],
  );

  return (
    <Card $selected={selected} $delay={index * 40} onClick={onCard}>
      <Checkbox onClick={onCheck} $selected={selected}>
        {selected ? "✓" : ""}
      </Checkbox>

      <ImageWrapper>
        <PetImage src={pet.url} alt={pet.title} loading="lazy" />
      </ImageWrapper>

      <CardBody>
        <CardTitle>{pet.title}</CardTitle>
        <CardDesc>{pet.description}</CardDesc>
        <CardDate>{formatDate(pet.created)}</CardDate>
      </CardBody>
    </Card>
  );
}

const Card = styled.article<{ $selected: boolean; $delay: number }>`
  position: relative;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.accent : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  cursor: pointer;
  transition:
    transform ${({ theme }) => theme.transitions.base},
    box-shadow ${({ theme }) => theme.transitions.base};
  animation: fadeUp 0.45s ease both;
  animation-delay: ${({ $delay }) => $delay}ms;

  ${({ $selected, theme }) =>
    $selected &&
    css`
      background: ${theme.colors.accentGlow};
    `}

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.cardHover};
  }

  @keyframes fadeUp {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const Checkbox = styled.div<{ $selected: boolean }>`
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 2px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.accent : "rgba(255,255,255,0.5)"};
  background: ${({ theme, $selected }) =>
    $selected ? theme.colors.accent : "rgba(15,14,13,0.55)"};
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.bg};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    transform: scale(1.1);
  }
`;

const ImageWrapper = styled.div`
  aspect-ratio: 4 / 3;
  overflow: hidden;
`;

const PetImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform ${({ theme }) => theme.transitions.base};

  ${Card}:hover & {
    transform: scale(1.05);
  }
`;

const CardBody = styled.div`
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const CardTitle = styled.h3`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CardDesc = styled.p`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textMuted};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CardDate = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.7rem;
  color: ${({ theme }) => theme.colors.textDim};
`;

// =============================================================================
// TOOLBAR
// =============================================================================

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name-asc", label: "Name A → Z" },
  { value: "name-desc", label: "Name Z → A" },
  { value: "date-newest", label: "Newest First" },
  { value: "date-oldest", label: "Oldest First" },
];

interface ToolbarProps {
  totalCount: number;
  allUrls: string[];
  search: string;
  sort: SortOption;
  onSearch: (q: string) => void;
  onSort: (s: SortOption) => void;
  onDownload: () => void;
  downloading: boolean;
}

export function Toolbar({
  totalCount,
  allUrls,
  search,
  sort,
  onSearch,
  onSort,
  onDownload,
  downloading,
}: ToolbarProps) {
  const { selected, selectAll, clearAll, count } = useSelection();
  const sizeLabel = useFileSize(Array.from(selected));

  return (
    <ToolbarWrap>
      <Row>
        <SearchWrap>
          <SearchIcon>⌕</SearchIcon>
          <SearchInput
            placeholder="Search by name or description…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
          {search && <ClearSearch onClick={() => onSearch("")}>×</ClearSearch>}
        </SearchWrap>

        <SortSelect
          value={sort}
          onChange={(e) => onSort(e.target.value as SortOption)}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </SortSelect>
      </Row>

      <Row>
        <ActionButton onClick={() => selectAll(allUrls)}>
          Select All
        </ActionButton>
        <ActionButton onClick={clearAll} disabled={count === 0}>
          Clear
        </ActionButton>

        <ResultCount>
          {totalCount} pet{totalCount !== 1 ? "s" : ""}
        </ResultCount>

        {count > 0 && (
          <SelectionBanner>
            {count} selected · ~{sizeLabel}
            <DownloadButton onClick={onDownload} disabled={downloading}>
              {downloading ? "Zipping…" : `⬇ Download (${count})`}
            </DownloadButton>
          </SelectionBanner>
        )}
      </Row>
    </ToolbarWrap>
  );
}

const ToolbarWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 0;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const SearchWrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 200px;
`;

const SearchIcon = styled.span`
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textDim};
  pointer-events: none;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 9px 36px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.pill};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.875rem;
  font-family: inherit;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textDim};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: ${({ theme }) => theme.shadows.glow};
  }
`;

const ClearSearch = styled.button`
  position: absolute;
  right: 11px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.borderLight};
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.bg};
  }
`;

const SortSelect = styled.select`
  padding: 9px 14px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.pill};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.875rem;
  font-family: inherit;
  outline: none;
  cursor: pointer;

  &:focus,
  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
  }

  option {
    background: ${({ theme }) => theme.colors.surface};
  }
`;

const ActionButton = styled.button<{ disabled?: boolean }>`
  padding: 7px 15px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme, disabled }) =>
    disabled ? theme.colors.textDim : theme.colors.textMuted};
  font-size: 0.82rem;
  font-weight: 500;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const ResultCount = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textDim};
  font-family: ${({ theme }) => theme.fonts.mono};
  margin-left: auto;
`;

const SelectionBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 7px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accentGlow};
  border: 1px solid ${({ theme }) => theme.colors.accent};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.mono};
`;

const DownloadButton = styled.button<{ disabled?: boolean }>`
  padding: 5px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, disabled }) =>
    disabled ? theme.colors.borderLight : theme.colors.accent};
  color: ${({ theme }) => theme.colors.bg};
  font-weight: 600;
  font-size: 0.8rem;
  font-family: inherit;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};

  &:hover:not(:disabled) {
    opacity: 0.85;
  }
`;

// =============================================================================
// PAGINATION
// =============================================================================

interface PaginationProps {
  page: number;
  totalPages: number;
  goTo: (p: number) => void;
}

export function Pagination({ page, totalPages, goTo }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | "…")[] = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("…");
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(totalPages - 1, page + 1);
      i++
    ) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  return (
    <PagWrapper>
      <PageButton onClick={() => goTo(page - 1)} disabled={page === 1}>
        ←
      </PageButton>

      {pages.map((p, i) =>
        p === "…" ? (
          <Ellipsis key={`e${i}`}>…</Ellipsis>
        ) : (
          <PageButton
            key={p}
            $active={p === page}
            onClick={() => goTo(p as number)}
          >
            {p}
          </PageButton>
        ),
      )}

      <PageButton onClick={() => goTo(page + 1)} disabled={page === totalPages}>
        →
      </PageButton>
    </PagWrapper>
  );
}

const PagWrapper = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 32px 0;
`;

const PageButton = styled.button<{ $active?: boolean; disabled?: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.accent : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.accent : theme.colors.surface};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.bg : theme.colors.textMuted};
  font-size: 0.875rem;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  opacity: ${({ disabled }) => (disabled ? 0.3 : 1)};
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const Ellipsis = styled.span`
  width: 36px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textDim};
`;
