import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import ProgressBar from "../components/layout/ProgressBar";
import FormNavigation from "../components/layout/FormNavigation";
import FormField from "../components/shared/FormField";
import { useCIFForm } from "../context/CIFFormContext";
import { STEP_LABELS } from "./stepConfig";

export default function StepLayout({ step, schema }) {
  const navigate = useNavigate();
  const { formData, updateStep, setSubmittedPayload } = useCIFForm();
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: formData[step.key],
    mode: "onBlur",
  });

  const stepIndex = STEP_LABELS.findIndex((entry) => entry.key === step.key);
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === STEP_LABELS.length - 1;

  const onSubmit = async (values) => {
    updateStep(step.key, values);

    if (!isLastStep) {
      navigate(STEP_LABELS[stepIndex + 1].route);
      return;
    }

    const payload = {
      ...formData,
      [step.key]: values,
      submittedAt: new Date().toISOString(),
    };

    setSubmittedPayload(payload);
    console.log("UK Visa CIF submission", payload);

    try {
      await fetch("/api/submit-cif", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.warn("Submission endpoint unavailable, payload logged locally.", error);
    }

    navigate("/success");
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <ProgressBar steps={STEP_LABELS} currentStep={step} />
        </div>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
            {step.sections.map((section) => (
              <section key={section.title} className="rounded-[2rem] bg-white p-6 shadow-panel">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
                </div>
                <div className="grid gap-5">
                  {section.fields.map((field) => (
                    <FormField key={field.name} fieldConfig={field} errors={methods.formState.errors} />
                  ))}
                </div>
              </section>
            ))}
            <FormNavigation
              isFirstStep={isFirstStep}
              isLastStep={isLastStep}
              onBack={() => {
                updateStep(step.key, methods.getValues());
                if (!isFirstStep) {
                  navigate(STEP_LABELS[stepIndex - 1].route);
                }
              }}
            />
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
