// Builder step 3: Regions.
import { ArrowDown, ArrowUp, Globe2, MapPin, Plus, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEntityId, type ReportRegion, type ResearchReport } from "@/lib/research-workspace";
import { moveItem } from "@/lib/workspace-helpers";

export function GeographyStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  function updateRegion(id: string, update: (region: ReportRegion) => ReportRegion) {
    onUpdate((current) => ({
      ...current,
      regions: current.regions.map((region) => (region.id === id ? update(region) : region)),
    }));
  }

  function addRegion() {
    onUpdate((current) => ({
      ...current,
      regions: [
        ...current.regions,
        { id: createEntityId("region"), name: "", description: "", countries: [""] },
      ],
    }));
  }

  return (
    <div className="editor-section">
      <div className="section-intro section-intro-inline">
        <div>
          <h3>Regional coverage</h3>
          <p>
            {report.regions.length} regions · Add countries and rest-of-region categories as needed.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={addRegion}>
          <Plus size={15} /> Add region
        </Button>
      </div>
      <div className="repeat-list">
        {report.regions.map((region, index) => (
          <article className="repeat-card" key={region.id}>
            <div className="repeat-card-head">
              <span className="repeat-index region-index">
                <Globe2 size={15} />
              </span>
              <div className="repeat-card-heading">
                <strong>{region.name || `Region ${index + 1}`}</strong>
                <small>{region.countries.length} countries / markets</small>
              </div>
              <IconButton
                label="Move region up"
                disabled={index === 0}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    regions: moveItem(current.regions, index, -1),
                  }))
                }
              >
                <ArrowUp size={15} />
              </IconButton>
              <IconButton
                label="Move region down"
                disabled={index === report.regions.length - 1}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    regions: moveItem(current.regions, index, 1),
                  }))
                }
              >
                <ArrowDown size={15} />
              </IconButton>
              <IconButton
                label="Delete region"
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    regions: current.regions.filter((item) => item.id !== region.id),
                  }))
                }
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="repeat-card-body">
              <div className="form-grid form-grid-two">
                <Field label="Region name">
                  <Input
                    className="field-control"
                    value={region.name}
                    onChange={(event) =>
                      updateRegion(region.id, (item) => ({ ...item, name: event.target.value }))
                    }
                    placeholder="e.g. North America"
                  />
                </Field>
                <Field label="Description">
                  <Input
                    className="field-control"
                    value={region.description}
                    onChange={(event) =>
                      updateRegion(region.id, (item) => ({
                        ...item,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Regional market context"
                  />
                </Field>
              </div>
              <div className="nested-list-heading">
                <span>Countries & sub-regions</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    updateRegion(region.id, (item) => ({
                      ...item,
                      countries: [...item.countries, ""],
                    }))
                  }
                >
                  <Plus size={14} /> Add country
                </Button>
              </div>
              <div className="country-grid">
                {region.countries.map((country, countryIndex) => (
                  <div className="country-row" key={`${region.id}-country-${countryIndex}`}>
                    <MapPin size={14} />
                    <Input
                      className="field-control"
                      aria-label={`Country ${countryIndex + 1}`}
                      value={country}
                      onChange={(event) => {
                        const nextName = event.target.value;
                        updateRegion(region.id, (item) => ({
                          ...item,
                          countries: item.countries.map((entry, currentIndex) =>
                            currentIndex === countryIndex ? nextName : entry,
                          ),
                        }));
                      }}
                      placeholder="Country or rest-of-region"
                    />
                    <IconButton
                      label="Move country up"
                      disabled={countryIndex === 0}
                      onClick={() =>
                        updateRegion(region.id, (item) => ({
                          ...item,
                          countries: moveItem(item.countries, countryIndex, -1),
                        }))
                      }
                    >
                      <ArrowUp size={14} />
                    </IconButton>
                    <IconButton
                      label="Move country down"
                      disabled={countryIndex === region.countries.length - 1}
                      onClick={() =>
                        updateRegion(region.id, (item) => ({
                          ...item,
                          countries: moveItem(item.countries, countryIndex, 1),
                        }))
                      }
                    >
                      <ArrowDown size={14} />
                    </IconButton>
                    <IconButton
                      label="Delete country"
                      onClick={() =>
                        updateRegion(region.id, (item) => ({
                          ...item,
                          countries: item.countries.filter(
                            (_entry, currentIndex) => currentIndex !== countryIndex,
                          ),
                        }))
                      }
                    >
                      <X size={14} />
                    </IconButton>
                  </div>
                ))}
                {region.countries.length === 0 ? (
                  <span className="quiet-note">No countries added.</span>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {report.regions.length === 0 ? (
        <EmptyState
          title="No regions added"
          action={
            <Button variant="outline" onClick={addRegion}>
              <Plus size={15} /> Add first region
            </Button>
          }
        />
      ) : null}
    </div>
  );
}
