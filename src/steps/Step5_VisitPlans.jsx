import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step5Schema from "../schemas/step5Schema";

export default function Step5VisitPlans() {
  return <StepLayout step={WIZARD_STEPS[4]} schema={step5Schema} />;
}
