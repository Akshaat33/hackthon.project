// ── Location Input Component ──

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  MapPin,
  Trash2,
  Star,
  Upload,
  Search,
  Pencil,
  Check,
  X,
  GripVertical,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRouteStore } from "@/store/useRouteStore";
import { DEMO_LOCATIONS } from "@/lib/constants";
import {
  usePlacesAutocomplete,
  type PlacePrediction,
} from "@/hooks/usePlacesAutocomplete";

// ─── Location Row (with inline editing) ─────────────────────────
interface LocationRowProps {
  id: string;
  index: number;
  name: string;
  address: string;
  isPriority: boolean;
}

function LocationRow({ id, index, name, address, isPriority }: LocationRowProps) {
  const removeLocation = useRouteStore((s) => s.removeLocation);
  const togglePriority = useRouteStore((s) => s.togglePriority);
  const updateLocation = useRouteStore((s) => s.updateLocation);

  const handleRemove = () => {
    removeLocation(id);
    toast.info(`Removed "${name}"`);
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editAddress, setEditAddress] = useState(address);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmedName = editName.trim();
    if (!trimmedName) {
      handleCancel();
      return;
    }
    updateLocation(id, {
      name: trimmedName,
      address: editAddress.trim() || trimmedName,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditName(name);
    setEditAddress(address);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") handleCancel();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="group flex items-center gap-2 rounded-xl border border-border/50 bg-muted/30 px-3 py-2 transition-all hover:border-primary/20 hover:bg-muted/60"
    >
      {/* Grip + Number badge */}
      <div className="flex items-center gap-1">
        <GripVertical className="h-3 w-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 cursor-grab" />
        <div
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            isPriority
              ? "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"
              : "bg-primary/10 text-primary"
          }`}
        >
          {index + 1}
        </div>
      </div>

      {/* Info / Edit mode */}
      {isEditing ? (
        <div className="flex-1 min-w-0 space-y-1">
          <Input
            ref={inputRef}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-7 rounded-lg text-sm px-2"
            placeholder="Location name"
          />
          <Input
            value={editAddress}
            onChange={(e) => setEditAddress(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-6 rounded-lg text-xs px-2 text-muted-foreground"
            placeholder="Address (optional)"
          />
        </div>
      ) : (
        <div
          className="flex-1 min-w-0 cursor-pointer"
          onDoubleClick={() => setIsEditing(true)}
        >
          <p className="text-sm font-medium truncate">{name}</p>
          <p className="text-xs text-muted-foreground truncate">{address}</p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-0.5 shrink-0">
        {isEditing ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-emerald-500 hover:text-emerald-600"
              onClick={handleSave}
            >
              <Check className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={handleCancel}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : (
          <>
            {/* Edit */}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/60 hover:text-foreground"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="h-3 w-3" />
            </Button>

            {/* Priority star */}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={() => togglePriority(id)}
            >
              <Star
                className={`h-3.5 w-3.5 transition-colors ${
                  isPriority
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground/40 hover:text-yellow-400"
                }`}
              />
            </Button>

            {/* Remove */}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive/60 hover:text-destructive"
              onClick={handleRemove}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main LocationInput Component ────────────────────────────────
export function LocationInput() {
  const [inputValue, setInputValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const locations = useRouteStore((s) => s.locations);
  const addLocation = useRouteStore((s) => s.addLocation);
  const setLocations = useRouteStore((s) => s.setLocations);

  const {
    isAvailable: hasPlaces,
    predictions,
    isSearching,
    search,
    getPlaceDetails,
    clearPredictions,
  } = usePlacesAutocomplete();

  // ── Debounced search ──
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handleInputChange = useCallback(
    (value: string) => {
      setInputValue(value);

      if (hasPlaces) {
        clearTimeout(searchTimeoutRef.current);
        if (value.trim().length >= 2) {
          searchTimeoutRef.current = setTimeout(() => {
            search(value.trim());
            setShowDropdown(true);
          }, 300);
        } else {
          clearPredictions();
          setShowDropdown(false);
        }
      }
    },
    [hasPlaces, search, clearPredictions]
  );

  // ── Close dropdown on outside click ──
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── Add location from autocomplete prediction ──
  const handleSelectPrediction = async (prediction: PlacePrediction) => {
    setShowDropdown(false);
    setInputValue("");
    clearPredictions();

    const details = await getPlaceDetails(prediction.placeId);
    if (details) {
      addLocation({
        id: `loc-${Date.now()}`,
        name: details.name || prediction.mainText,
        address: details.address || prediction.description,
        lat: details.lat,
        lng: details.lng,
        isPriority: false,
      });
    } else {
      // Fallback if details fetch fails
      addManualLocation(prediction.mainText);
    }
  };

  // ── Add location manually (no Google) ──
  const addManualLocation = (nameOverride?: string) => {
    const name = (nameOverride || inputValue).trim();
    if (!name) return;

    // Generate plausible coords around Mumbai
    addLocation({
      id: `loc-${Date.now()}`,
      name,
      address: name,
      lat: 19.076 + (Math.random() - 0.5) * 0.1,
      lng: 72.877 + (Math.random() - 0.5) * 0.1,
      isPriority: false,
    });
    setInputValue("");
    clearPredictions();
    setShowDropdown(false);
    toast.info(`Added "${name}"`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      // If predictions are showing and the user hits Enter, add manually
      addManualLocation();
    }
    if (e.key === "Escape") {
      setShowDropdown(false);
      clearPredictions();
    }
  };

  const loadDemoData = () => {
    setLocations(DEMO_LOCATIONS);
    toast.success("Demo data loaded", {
      description: `${DEMO_LOCATIONS.length} Mumbai delivery locations added.`,
    });
  };

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <MapPin className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-base">Delivery Locations</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">
            {locations.length} stop{locations.length !== 1 ? "s" : ""}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Search / Add input with autocomplete */}
        <div className="relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
              <Input
                ref={inputRef}
                placeholder={
                  hasPlaces
                    ? "Search places with Google..."
                    : "Enter location name..."
                }
                className="h-9 rounded-xl bg-muted/50 text-sm pl-8"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (predictions.length > 0) setShowDropdown(true);
                }}
              />
              {/* Google badge */}
              {hasPlaces && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-muted-foreground/50 font-medium">
                  Google
                </span>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-9 rounded-xl shrink-0"
              onClick={() => addManualLocation()}
              disabled={!inputValue.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Autocomplete dropdown */}
          <AnimatePresence>
            {showDropdown && predictions.length > 0 && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-popover shadow-xl overflow-hidden"
              >
                {predictions.map((p) => (
                  <button
                    key={p.placeId}
                    type="button"
                    className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-accent"
                    onClick={() => handleSelectPrediction(p)}
                  >
                    <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {p.mainText}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {p.secondaryText}
                      </p>
                    </div>
                  </button>
                ))}
                <div className="px-3 py-1.5 border-t border-border">
                  <p className="text-[10px] text-muted-foreground/50 text-right">
                    Powered by Google
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Separator />

        {/* Location list */}
        <div className="space-y-2 max-h-[240px] overflow-y-auto scrollbar-thin pr-1">
          <AnimatePresence mode="popLayout">
            {locations.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-6"
              >
                <MapPin className="h-6 w-6 text-muted-foreground/25 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">
                  No locations added yet
                </p>
                <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                  Type a name above or load demo data below
                </p>
              </motion.div>
            )}
            {locations.map((entry, index) => (
              <LocationRow
                key={entry.id}
                id={entry.id}
                index={index}
                name={entry.name}
                address={entry.address}
                isPriority={entry.isPriority}
              />
            ))}
          </AnimatePresence>
        </div>

        <Separator />

        {/* Load demo data */}
        <Button
          variant="outline"
          size="sm"
          className="w-full rounded-xl text-xs h-8"
          onClick={loadDemoData}
        >
          <Upload className="mr-1.5 h-3 w-3" />
          Load Demo Data ({DEMO_LOCATIONS.length} locations)
        </Button>
      </CardContent>
    </Card>
  );
}
