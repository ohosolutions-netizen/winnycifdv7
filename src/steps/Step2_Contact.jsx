import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step2Schema from "../schemas/step2Schema";

export default function Step2Contact() {
  return <StepLayout step={WIZARD_STEPS[1]} schema={step2Schema} />;
}
