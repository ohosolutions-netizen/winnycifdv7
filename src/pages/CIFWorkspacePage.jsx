import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import ApplicantSidebar from "../components/layout/ApplicantSidebar";
import SectionTabs from "../components/layout/SectionTabs";
import FormField from "../components/shared/FormField";
import { useCIFForm } from "../context/CIFFormContext";
import { isEmptyValue, isVisible } from "../lib/utils";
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

function mapRoleToCifBucket(role) {
  return role === "Primary applicant" ? "Main Applicant" : role;
}

function getCompositeVisibleKeys(field) {
  return (field.subfields ?? []).filter((subfield) => !subfield.is_hidden).map((subfield) => subfield.link_name);
}

function countFieldMetrics(field, values, rootValues = values) {
  if (!isVisible(field, values, rootValues)) {
    return { total: 0, completed: 0 };
  }

  const value = field.name.split(".").reduce((acc, key) => acc?.[key], rootValues);

  if (field.type === "info") {
    return { total: 0, completed: 0 };
  }

  if (field.type === "array") {
    const rows = Array.isArray(value) ? value : [];
    if (rows.length === 0) {
      return { total: 1, completed: 0 };
    }

    return rows.reduce(
      (acc, row, index) => {
        const rowMetrics = field.itemFields.reduce(
          (childAcc, childField) => {
            const metrics = countFieldMetrics(
              { ...childField, name: `${field.name}.${index}.${childField.name}` },
              row,
              rootValues,
            );
            return {
              total: childAcc.total + metrics.total,
              completed: childAcc.completed + metrics.completed,
            };
          },
          { total: 0, completed: 0 },
        );

        return {
          total: acc.total + rowMetrics.total,
          completed: acc.completed + rowMetrics.completed,
        };
      },
      { total: 0, completed: 0 },
    );
  }

  if (field.type === "address" || field.type === "name") {
    const keys = getCompositeVisibleKeys(field);
    const completed = keys.filter((key) => !isEmptyValue(value?.[key])).length;
    return { total: keys.length, completed };
  }

  return {
    total: 1,
    completed: isEmptyValue(value) ? 0 : 1,
  };
}

function countStepCompletion(stepConfig, formData) {
  const metrics = stepConfig.sections.reduce(
    (acc, section) => {
      section.fields.forEach((field) => {
        const fieldMetrics = countFieldMetrics(field, formData, formData);
        acc.total += fieldMetrics.total;
        acc.completed += fieldMetrics.completed;
      });
      return acc;
    },
    { total: 0, completed: 0 },
  );

  if (metrics.total === 0) return 0;
  return Math.round((metrics.completed / metrics.total) * 100);
}

function hasVisibleFields(section, formData) {
  return section.fields.some((field) => isVisible(field, formData, formData));
}

function countCompletion(applicantData) {
  const totals = STEP_LABELS.reduce(
    (acc, step) => {
      const stepConfig = WIZARD_STEPS.find((item) => item.key === step.key);
      const percentage = countStepCompletion(stepConfig, applicantData?.[step.key] ?? {});
      acc.total += 100;
      acc.completed += percentage;
      return acc;
    },
    { total: 0, completed: 0 },
  );

  if (totals.total === 0) return 0;
  return Math.round((totals.completed / totals.total) * 100);
}

function getNextIncompleteStep(applicantFormData) {
  return STEP_LABELS.find((step) => {
    const stepConfig = WIZARD_STEPS.find((item) => item.key === step.key);
    return countStepCompletion(stepConfig, applicantFormData?.[step.key] ?? {}) < 100;
  });
}

function normalizeStepPayload(stepKey, values, selectedApplicant) {
  if (stepKey !== "visitPlans") {
    return values;
  }

  const mainReason = values?.UK_CIF_1?.What_is_the_main_reason_for_your_visit_to_the_UK;
  return {
    ...values,
    UK_CIF_1: {
      ...(values?.UK_CIF_1 ?? {}),
      This_CIF_belongs_to: mapRoleToCifBucket(selectedApplicant.role),
      Cilent_Name: selectedApplicant.name,
    },
    UK_CIF_2: mainReason
      ? {
          ...(values?.UK_CIF_2 ?? {}),
          What_is_the_main_reason_for_your_visit_to_the_UK1: mainReason,
        }
      : values?.UK_CIF_2 ?? {},
  };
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

  const currentStepValues = methods.watch();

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
    updateStep(activeStep.key, normalizeStepPayload(activeStep.key, values, selectedApplicant), selectedApplicant.id);
  };

  if (!selectedApplicant) return null;

  const completion = countCompletion(selectedApplicant.formData);
  const nextIncompleteStep = getNextIncompleteStep(selectedApplicant.formData);
  const visibleSections = activeStep.sections.filter((section) => hasVisibleFields(section, currentStepValues ?? {}));
  const activeStepCompletion = countStepCompletion(activeStep, selectedApplicant.formData[activeStep.key] ?? {});

  const handleSidebarSelect = (applicantId, nextKey) => {
    updateStep(
      activeStep.key,
      normalizeStepPayload(activeStep.key, methods.getValues(), selectedApplicant),
      selectedApplicant.id,
    );

    if (applicantId && applicantId !== selectedApplicant.id) {
      setSelectedApplicantId(applicantId);
    }

    if (nextKey) {
      setActiveSectionKey(nextKey);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="mx-auto grid max-w-[1600px] gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <ApplicantSidebar
          applicants={applicants}
          selectedApplicantId={selectedApplicantId ?? selectedApplicant.id}
          onSelectApplicant={handleSidebarSelect}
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
          steps={STEP_LABELS}
          activeSectionKey={activeStep.key}
          getStepCompletion={(stepKey) => {
            const stepConfig = WIZARD_STEPS.find((item) => item.key === stepKey);
            return countStepCompletion(stepConfig, selectedApplicant.formData?.[stepKey] ?? {});
          }}
        />

        <div className="space-y-5">
          <section className="overflow-hidden rounded-[2rem] border border-[rgba(29,39,82,0.08)] bg-white shadow-[0_30px_100px_rgba(21,32,73,0.08)]">
            <div className="flex flex-col gap-8 p-7 md:p-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                    <span className="uppercase tracking-[0.28em] text-[#1bcfc2]">
                      Step {activeStep.index}
                    </span>
                    <span className="rounded-full bg-[#e9fbf7] px-3 py-1 text-[#1b7a69]">
                      {activeStepCompletion < 100 ? "In progress" : "Ready to review"}
                    </span>
                  </div>
                  <h1 className="mt-4 max-w-[12ch] text-[clamp(2.6rem,5vw,4.6rem)] font-semibold leading-[0.92] tracking-[-0.06em] text-[#242454]">
                    {activeStep.title}
                  </h1>
                  <p className="mt-4 max-w-2xl text-lg text-[#767b94]">
                    Guided UK visa questions for {selectedApplicant.name}. We only show fields that
                    matter for this applicant and their travel plans.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() =>
                      updateStep(
                        activeStep.key,
                        normalizeStepPayload(activeStep.key, methods.getValues(), selectedApplicant),
                        selectedApplicant.id,
                      )
                    }
                    className="rounded-full px-3 py-2 text-[#2363f2] transition hover:bg-[#f3f7ff]"
                  >
                    Save &amp; resume later
                  </button>
                  <span className="rounded-full bg-[#e7faf4] px-4 py-2 text-[#237e67]">Secure intake</span>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
                <div className="rounded-[1.6rem] bg-[#f7f9fe] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8288a2]">
                    Applicant
                  </p>
                  <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8efff] text-sm font-bold text-[#2c59de]">
                        {selectedApplicant.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <input
                          value={nameDraft}
                          onChange={(event) => setNameDraft(event.target.value)}
                          onBlur={() =>
                            updateApplicantMeta(selectedApplicant.id, {
                              name: nameDraft || "Unnamed applicant",
                            })
                          }
                          className="max-w-md border-none bg-transparent px-0 py-0 text-2xl font-semibold text-[#242454] shadow-none focus:shadow-none focus:ring-0"
                        />
                        <p className="mt-1 text-sm text-[#7a8099]">
                          {selectedApplicant.role} • UK visa client information form
                        </p>
                      </div>
                    </div>

                    {nextIncompleteStep ? (
                      <button
                        type="button"
                        onClick={() => setActiveSectionKey(nextIncompleteStep.key)}
                        className="rounded-full border border-[#d9deef] bg-white px-4 py-3 text-sm font-semibold text-[#2a2f57]"
                      >
                        Continue with Step {nextIncompleteStep.index}
                      </button>
                    ) : (
                      <div className="rounded-full border border-[#ccefe4] bg-[#effaf5] px-4 py-3 text-sm font-semibold text-[#237e67]">
                        All sections complete
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-[1.6rem] bg-[#f7f9fe] p-5">
                  <div className="flex items-center justify-between text-sm font-semibold text-[#5a617f]">
                    <span>Overall completion</span>
                    <span className="text-[#242454]">{completion}%</span>
                  </div>
                  <div className="mt-4 h-3 rounded-full bg-[#dde4f2]">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-[#1fd5c8] to-[#2a66f6] transition-all"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm text-[#7a8099]">
                    {visibleSections.length} section{visibleSections.length === 1 ? "" : "s"} active in this step.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#edf1f7] bg-[#fdfefe] px-7 py-5 md:px-8">
              <SectionTabs
                steps={STEP_LABELS}
                activeSectionKey={activeStep.key}
                getStepCompletion={(stepKey) => {
                  const stepConfig = WIZARD_STEPS.find((item) => item.key === stepKey);
                  return countStepCompletion(stepConfig, selectedApplicant.formData?.[stepKey] ?? {});
                }}
                onSelect={(nextKey) => {
                  updateStep(
                    activeStep.key,
                    normalizeStepPayload(activeStep.key, methods.getValues(), selectedApplicant),
                    selectedApplicant.id,
                  );
                  setActiveSectionKey(nextKey);
                }}
              />
            </div>
          </section>

          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(saveCurrentSection)} className="space-y-5">
              {visibleSections.map((section, index) => (
                <section
                  key={section.title}
                  className="rounded-[2rem] border border-[rgba(29,39,82,0.08)] bg-white p-6 shadow-[0_24px_60px_rgba(29,39,82,0.07)] md:p-8"
                >
                  <div className="mb-6 flex flex-col gap-4 border-b border-[#edf1f7] pb-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1bcfc2]">
                        Section {index + 1}
                      </p>
                      <h2 className="mt-2 text-[2rem] font-semibold leading-tight tracking-[-0.04em] text-[#242454]">
                        {section.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#7a8099]">
                        Answer with the same wording you would use on official UK visa records.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#eaf3ff] px-3 py-1 text-xs font-semibold text-[#2b4fd4]">
                        UK intake
                      </span>
                      <span className="rounded-full bg-[#f4f7fd] px-3 py-1 text-xs font-semibold text-[#67708f]">
                        {selectedApplicant.role}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-5">
                    {section.fields.map((field) => (
                      <FormField key={field.name} fieldConfig={field} errors={methods.formState.errors} />
                    ))}
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-full border border-[#d9deef] bg-white px-5 py-3 text-sm font-semibold text-[#2a2f57]"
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
