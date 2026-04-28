import StepLayout from "./StepLayout";
import { WIZARD_STEPS } from "./stepConfig";
import step7Schema from "../schemas/step7Schema";

export default function Step7Character() {
  return <StepLayout step={WIZARD_STEPS[6]} schema={step7Schema} />;
}
