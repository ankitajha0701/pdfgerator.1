// Builder step 5: Sections.
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createEntityId, type ReportSection, type ResearchReport } from "@/lib/research-workspace";
import { moveItem } from "@/lib/workspace-helpers";

export function ContentStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  function updateSection(id: string, update: (section: ReportSection) => ReportSection) {
    onUpdate((current) => ({
      ...current,
      sections: current.sections.map((section) => (section.id === id ? update(section) : section)),
    }));
  }
  function addSection() {
    onUpdate((current) => ({
      ...current,
      sections: [
        ...current.sections,
        { id: createEntityId("section"), title: "New report section", body: "" },
      ],
    }));
  }

  return (
    <div className="editor-section">
      <div className="section-intro section-intro-inline">
        <div>
          <h3>Report narrative</h3>
          <p>{report.sections.length} sections · Arrange them in your preferred order.</p>
        </div>
        <Button variant="outline" size="sm" onClick={addSection}>
          <Plus size={15} /> Add section
        </Button>
      </div>
      <div className="repeat-list">
        {report.sections.map((section, index) => (
          <article className="repeat-card content-repeat-card" key={section.id}>
            <div className="repeat-card-head">
              <span className="repeat-index">{String(index + 1).padStart(2, "0")}</span>
              <div className="repeat-card-heading">
                <strong>{section.title || `Section ${index + 1}`}</strong>
                <small>Report narrative</small>
              </div>
              <IconButton
                label="Move section up"
                disabled={index === 0}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    sections: moveItem(current.sections, index, -1),
                  }))
                }
              >
                <ArrowUp size={15} />
              </IconButton>
              <IconButton
                label="Move section down"
                disabled={index === report.sections.length - 1}
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    sections: moveItem(current.sections, index, 1),
                  }))
                }
              >
                <ArrowDown size={15} />
              </IconButton>
              <IconButton
                label="Delete section"
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    sections: current.sections.filter((item) => item.id !== section.id),
                  }))
                }
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="repeat-card-body form-grid">
              <Field label="Section heading">
                <Input
                  className="field-control"
                  value={section.title}
                  onChange={(event) =>
                    updateSection(section.id, (item) => ({ ...item, title: event.target.value }))
                  }
                />
              </Field>
              <Field label="Section content">
                <Textarea
                  className="field-control field-textarea narrative-input"
                  value={section.body}
                  onChange={(event) =>
                    updateSection(section.id, (item) => ({ ...item, body: event.target.value }))
                  }
                  placeholder="Write your market analysis..."
                />
              </Field>
            </div>
          </article>
        ))}
      </div>
      {report.sections.length === 0 ? (
        <EmptyState
          title="No report sections added"
          action={
            <Button variant="outline" onClick={addSection}>
              <Plus size={15} /> Add a section
            </Button>
          }
        />
      ) : null}
      <div className="section-library">
        <span>Common sections</span>
        {[
          "Executive summary",
          "Market overview",
          "Market drivers",
          "Market restraints",
          "Market opportunities",
          "Market challenges",
          "SWOT analysis",
          "PESTEL analysis",
          "Porter's five forces",
          "COVID-19 impact",
          "Conclusion",
          "Research methodology",
          "Data sources",
          "Legal disclaimer",
        ]
          .filter(
            (title) =>
              !report.sections.some(
                (section) => section.title.toLowerCase() === title.toLowerCase(),
              ),
          )
          .map((title) => (
            <Button
              key={title}
              variant="ghost"
              size="sm"
              onClick={() =>
                onUpdate((current) => ({
                  ...current,
                  sections: [
                    ...current.sections,
                    { id: createEntityId("section"), title, body: "" },
                  ],
                }))
              }
            >
              <Plus size={13} /> {title}
            </Button>
          ))}
      </div>
    </div>
  );
}
