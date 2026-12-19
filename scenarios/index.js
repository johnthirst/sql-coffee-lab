// scenarios/index.js - Registry of all SQL training scenarios
import { coffeeScenario } from "./coffee.js";
import { birgittaScenario } from "./birgitta.js";
import { britleyScenario } from "./britley.js";
import { heltonScenario } from "./helton.js";

export const SCENARIOS = [
  coffeeScenario,
  birgittaScenario,
  britleyScenario,
  heltonScenario,
];

export function getScenario(id) {
  return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
}
