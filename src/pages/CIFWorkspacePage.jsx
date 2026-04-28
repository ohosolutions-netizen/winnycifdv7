import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import ApplicantSidebar from "../components/layout/ApplicantSidebar";
import SectionTabs from "../components/layout/SectionTabs";
import FormField from "../components/shared/FormField";
import { useCIFForm } from "../context/CIFFormContext";
import { isEmptyValue } from "../lib/utils";
import step1Schema from "../schemas/step1Schema";
import step2Schema from "../schemas/step2Schema";
import step3Schema from "../schemas/step3Schema";
import step4Schema from "../schemas/step4Schema";
import step5Schema from "../schemas/step5Schema";
import step6Schema from "../schemas/step6Schema";
import step7Schema from "../schemas/step7Schema";
import { STEP_LABELS, WIZARD_STEPS } from "../steps/stepConfig";

const SCHEMA_BY_STEP = {
  identity: step1Schema,
  contact: step2Schema,
  passport: step3Schema,
  financials: step4Schema,
  visitPlans: step5Schema,
  travelHistory: step6Schema,
  character: step7Schema,
};

function countCompletion(data) {
  const totalSections = Object.keys(data ?? {}).length;
  const completedSections = Object.values(data ?? {}).filter((sectionValue) => !isEmptyValue(sectionValue)).length;
  if (totalSections === 0) return 0;
  return Math.round((completedSections / totalSections) * 100);
}

function countSectionCompletion(sectionData) {
  if (!sectionData || typeof sectionData !== "object") return 0;

  const entries = Object.entries(sectionData).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return 0;

  const completedEntries = entries.filter(([, value]) => !isEmptyValue(value)).length;
  return Math.round((completedEntries / entries.length) * 100);
}

function getNextIncompleteStep(applicantFormData) {
  return STEP_LABELS.find((step) => countSectionCompletion(applicantFormData?.[step.key]) < 100);
}

export default function CIFWorkspacePage() {
  const {
    applicants,
    selectedApplicant,
    selectedApplicantId,
    activeSectionKey,
    setSelectedApplicantId,
    setActiveSectionKey,
    addApplicant,
    updateApplicantMeta,
    updateStep,
  } = useCIFForm();
  const [nameDraft, setNameDraft] = useState(selectedApplicant?.name ?? "");
  const [isAddingApplicant, setIsAddingApplicant] = useState(false);
  const [applicantDraft, setApplicantDraft] = useState({
    name: "",
    role: "Spouse",
  });

  const activeStep = useMemo(
    () => WIZARD_STEPS.find((step) => step.key === activeSectionKey) ?? WIZARD_STEPS[0],
    [activeSectionKey],
  );

  const methods = useForm({
    resolver: zodResolver(SCHEMA_BY_STEP[activeStep.key]),
    defaultValues: selectedApplicant?.formData?.[activeStep.key] ?? {},
    mode: "onBlur",
  });

  useEffect(() => {
    methods.reset(selectedApplicant?.formData?.[activeStep.key] ?? {});
    setNameDraft(selectedApplicant?.name ?? "");
  }, [activeStep.key, methods, selectedApplicant]);

  const handleApplicantDraftChange = (key, value) => {
    setApplicantDraft((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmitApplicant = () => {
    const cleanedName = applicantDraft.name.trim();

    if (!cleanedName) {
      return;
    }

    addApplicant({
      name: cleanedName,
      role: applicantDraft.role,
    });
    setIsAddingApplicant(false);
    setApplicantDraft({
      name: "",
      role: "Spouse",
    });
    setActiveSectionKey("identity");
  };

  const saveCurrentSection = async (values) => {
    if (!selectedApplicant) return;
    updateStep(activeStep.key, values, selectedApplicant.id);
  };

  if (!selectedApplicant) return null;

  const completion = countCompletion(selectedApplicant.formData);
  const nextIncompleteStep = getNextIncompleteStep(selectedApplicant.formData);

  return (
    <div className="min-h-screen bg-[#f5f8fe] px-4 py-6">
      <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <ApplicantSidebar
          applicants={applicants}
          selectedApplicantId={selectedApplicantId ?? selectedApplicant.id}
          onSelectApplicant={setSelectedApplicantId}
          onStartAddApplicant={() => setIsAddingApplicant(true)}
          isAddingApplicant={isAddingApplicant}
          applicantDraft={applicantDraft}
          onApplicantDraftChange={handleApplicantDraftChange}
          onSubmitApplicant={handleSubmitApplicant}
          onCancelAddApplicant={() => {
            setIsAddingApplicant(false);
            setApplicantDraft({
              name: "",
              role: "Spouse",
            });
          }}
          getCompletion={countCompletion}
        />

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                  {selectedApplicant.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      value={nameDraft}
                      onChange={(event) => setNameDraft(event.target.value)}
                      onBlur={() => updateApplicantMeta(selectedApplicant.id, { name: nameDraft || "Unnamed applicant" })}
                      className="max-w-md border-none bg-transparent px-0 py-0 text-3xl font-semibold text-ink shadow-none focus:ring-0"
                    />
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      In Progress
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    {selectedApplicant.role} • UK Visa Client Information Form
                  </p>
                  {nextIncompleteStep ? (
                    <button
                      type="button"
                      onClick={() => setActiveSectionKey(nextIncompleteStep.key)}
                      className="mt-3 inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900"
                    >
                      Fill next: Step {nextIncompleteStep.index} - {nextIncompleteStep.label}
                    </button>
                  ) : (
                    <div className="mt-3 inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
                      All sections complete
                    </div>
                  )}
                </div>
              </div>

              <div className="min-w-[220px] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  <span>CIF completion</span>
                  <span>{completion}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <SectionTabs
            steps={STEP_LABELS}
            activeSectionKey={activeStep.key}
            getStepCompletion={(stepKey) => countSectionCompletion(selectedApplicant.formData?.[stepKey])}
            onSelect={(nextKey) => {
              updateStep(activeStep.key, methods.getValues(), selectedApplicant.id);
              setActiveSectionKey(nextKey);
            }}
          />

          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(saveCurrentSection)}
              className="space-y-5"
            >
              {activeStep.sections.map((section) => (
                <section key={section.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
                  <div className="mb-6 flex flex-col gap-3 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-ink">{section.title}</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Editable CIF fields for {selectedApplicant.name}.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          countSectionCompletion(selectedApplicant.formData[activeStep.key]) < 100
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {countSectionCompletion(selectedApplicant.formData[activeStep.key])}% complete
                      </span>
                      <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                        Individual
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-5">
                    {section.fields.map((field) => (
                      <FormField key={field.name} fieldConfig={field} errors={methods.formState.errors} />
                    ))}
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700"
                    >
                      Save this section
                    </button>
                  </div>
                </section>
              ))}
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}
