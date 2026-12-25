"""Score a typed transcript with real Prism, to tune the cut-offs.

Run from server/: python -m scripts.score_transcript transcripts/day7_refusal.json
"""

import asyncio
import json
import sys

import scoring
from scenarios import SCENARIOS


async def main(path: str) -> None:
    with open(path, encoding="utf-8") as file:
        case = json.load(file)
    scenario = SCENARIOS[case["day"]]
    transcript = case["transcript"]
    if scoring.spoken_replies(transcript) < scoring.MIN_SPOKEN_REPLIES:
        print("try_again: fewer than two spoken replies")
        return
    probabilities = await scoring.ask_prism(transcript, scenario)
    for key, p in probabilities.items():
        print(f"{key:22} {p:.3f}  -> {scoring.decide(p)}")
    result = scoring.compute(scenario, probabilities, case["verdict"], case["next_step"])
    print(f"score={result['score']} capped={result['capped']}\n{result['tip']}")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
