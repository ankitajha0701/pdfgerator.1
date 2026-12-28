// Builder step 2: Segments.
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEntityId, type ReportSegment, type ResearchReport } from "@/lib/research-workspace";
import { moveItem } from "@/lib/workspace-helpers";

export function SegmentStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  function addSegment() {
    onUpdate((current) => ({
      ...current,
      segments: [
        ...current.segments,
        { id: createEntityId("segment"), name: "", description: "", categories: [""] },
      ],
    }));
  }

  function updateSegment(id: string, update: (segment: ReportSegment) => ReportSegment) {
    onUpdate((current) => ({
      ...current,
      segments: current.segments.map((segment) => (segment.id === id ? update(segment) : segment)),
    }));
  }

  return (
    <div className="editor-section">
      <div className="section-intro section-intro-inline">
        <div>
          <h3>Market segments</h3>
          <p>{report.segments.length} segments · Categories can be added under each segment.</p>
        </div>
        <Button variant="outline" size="sm" onClick={addSegment}>
          <Plus size={15} /> Add segment
        </Button>
      </div>
      <div className="repeat-list">
        {report.segments.map((segment, index) => (
          <article className="repeat-card" key={segment.id}>
            <div className="repeat-card-head">
              <span className="repeat-index">{String(index + 1).padStart(2, "0")}</span>
              <div className="repeat-card-heading">
                <strong>{segment.name || `Segment ${index + 1}`}</strong>
                <small>{segment.categories.length} categories</small>
              </div>
              <IconButton
                label="Move segment up"
                disabled={index === 0}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    segments: moveItem(current.segments, index, -1),
                  }))
                }
              >
                <ArrowUp size={15} />
              </IconButton>
              <IconButton
                label="Move segment down"
                disabled={index === report.segments.length - 1}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    segments: moveItem(current.segments, index, 1),
                  }))
                }
              >
                <ArrowDown size={15} />
              </IconButton>
              <IconButton
                label="Delete segment"
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    segments: current.segments.filter((item) => item.id !== segment.id),
                  }))
                }
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="repeat-card-body">
              <div className="form-grid form-grid-two">
                <Field label="Segment name">
                  <Input
                    className="field-control"
                    value={segment.name}
                    onChange={(event) =>
                      updateSegment(segment.id, (item) => ({ ...item, name: event.target.value }))
                    }
                    placeholder="e.g. By product type"
                  />
                </Field>
                <Field label="Description">
                  <Input
                    className="field-control"
                    value={segment.description}
                    onChange={(event) =>
                      updateSegment(segment.id, (item) => ({
                        ...item,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Short segment description"
                  />
                </Field>
              </div>
              <div className="nested-list-heading">
                <span>Categories / sub-segments</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    updateSegment(segment.id, (item) => ({
                      ...item,
                      categories: [...item.categories, ""],
                    }))
                  }
                >
                  <Plus size={14} /> Add category
                </Button>
              </div>
              <div className="category-list">
                {segment.categories.map((category, categoryIndex) => (
                  <div className="category-row" key={`${segment.id}-category-${categoryIndex}`}>
                    <span className="category-grip" aria-hidden="true">
                      ⋮⋮
                    </span>
                    <Input
                      className="field-control"
                      aria-label={`Category ${categoryIndex + 1}`}
                      value={category}
                      onChange={(event) =>
                        updateSegment(segment.id, (item) => ({
                          ...item,
                          categories: item.categories.map((entry, currentIndex) =>
                            currentIndex === categoryIndex ? event.target.value : entry,
                          ),
                        }))
                      }
                      placeholder="Category name"
                    />
                    <IconButton
                      label="Move category up"
                      disabled={categoryIndex === 0}
                      onClick={() =>
                        updateSegment(segment.id, (item) => ({
                          ...item,
                          categories: moveItem(item.categories, categoryIndex, -1),
                        }))
                      }
                    >
                      <ArrowUp size={14} />
                    </IconButton>
                    <IconButton
                      label="Move category down"
                      disabled={categoryIndex === segment.categories.length - 1}
                      onClick={() =>
                        updateSegment(segment.id, (item) => ({
                          ...item,
                          categories: moveItem(item.categories, categoryIndex, 1),
                        }))
                      }
                    >
                      <ArrowDown size={14} />
                    </IconButton>
                    <IconButton
                      label="Delete category"
                      onClick={() =>
                        updateSegment(segment.id, (item) => ({
                          ...item,
                          categories: item.categories.filter(
                            (_entry, currentIndex) => currentIndex !== categoryIndex,
                          ),
                        }))
                      }
                    >
                      <X size={14} />
                    </IconButton>
                  </div>
                ))}
                {segment.categories.length === 0 ? (
                  <span className="quiet-note">No categories added.</span>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {report.segments.length === 0 ? (
        <EmptyState
          title="No segments added"
          action={
            <Button variant="outline" onClick={addSegment}>
              <Plus size={15} /> Add first segment
            </Button>
          }
        />
      ) : null}
    </div>
  );
}
