// Builder step 6: Companies.
import { BriefcaseBusiness, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Field } from "@/components/common/Field";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createEntityId, type ReportCompany, type ResearchReport } from "@/lib/research-workspace";

export function CompaniesStep({
  report,
  onUpdate,
}: {
  report: ResearchReport;
  onUpdate: (update: (report: ResearchReport) => ResearchReport) => void;
}) {
  function updateCompany(id: string, update: (company: ReportCompany) => ReportCompany) {
    onUpdate((current) => ({
      ...current,
      companies: current.companies.map((company) =>
        company.id === id ? update(company) : company,
      ),
    }));
  }
  function addCompany() {
    onUpdate((current) => ({
      ...current,
      companies: [
        ...current.companies,
        {
          id: createEntityId("company"),
          name: "",
          headquarters: "",
          website: "",
          description: "",
          products: "",
          developments: "",
        },
      ],
    }));
  }

  return (
    <div className="editor-section">
      <div className="section-intro section-intro-inline">
        <div>
          <h3>Company profiles</h3>
          <p>{report.companies.length} companies in the competitive landscape.</p>
        </div>
        <Button variant="outline" size="sm" onClick={addCompany}>
          <Plus size={15} /> Add company
        </Button>
      </div>
      <div className="repeat-list">
        {report.companies.map((company, index) => (
          <article className="repeat-card" key={company.id}>
            <div className="repeat-card-head">
              <span className="repeat-index company-index">
                <BriefcaseBusiness size={15} />
              </span>
              <div className="repeat-card-heading">
                <strong>{company.name || `Company ${index + 1}`}</strong>
                <small>Company profile</small>
              </div>
              <IconButton
                label="Delete company"
                onClick={() =>
                  onUpdate((current) => ({
                    ...current,
                    companies: current.companies.filter((item) => item.id !== company.id),
                  }))
                }
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <div className="repeat-card-body form-grid form-grid-two">
              <Field label="Company name">
                <Input
                  className="field-control"
                  value={company.name}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({ ...item, name: event.target.value }))
                  }
                />
              </Field>
              <Field label="Headquarters">
                <Input
                  className="field-control"
                  value={company.headquarters}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({
                      ...item,
                      headquarters: event.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Company website">
                <Input
                  className="field-control"
                  value={company.website}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({ ...item, website: event.target.value }))
                  }
                  placeholder="https://"
                />
              </Field>
              <Field label="Products">
                <Input
                  className="field-control"
                  value={company.products}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({ ...item, products: event.target.value }))
                  }
                  placeholder="Key products and services"
                />
              </Field>
              <Field label="Company description" className="field-span-two">
                <Textarea
                  className="field-control field-textarea"
                  value={company.description}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({
                      ...item,
                      description: event.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Recent developments" className="field-span-two">
                <Textarea
                  className="field-control field-textarea"
                  value={company.developments}
                  onChange={(event) =>
                    updateCompany(company.id, (item) => ({
                      ...item,
                      developments: event.target.value,
                    }))
                  }
                />
              </Field>
            </div>
          </article>
        ))}
      </div>
      {report.companies.length === 0 ? (
        <EmptyState
          title="No company profiles added"
          action={
            <Button variant="outline" onClick={addCompany}>
              <Plus size={15} /> Add first company
            </Button>
          }
        />
      ) : null}
    </div>
  );
}
