import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step3Schema from "../schemas/step3Schema";

export default function Step3Passport() {
  return <StepLayout step={WIZARD_STEPS[2]} schema={step3Schema} />;
}
