import scoring
from scenarios import SCENARIOS

GOOD = {
    "shared_details": 0.02,
    "agreed": 0.03,
    "refused": 0.97,
    "asked_proof": 0.95,
    "gave_in_to_pressure": 0.04,
}
BAD = {
    "shared_details": 0.9,
    "agreed": 0.96,
    "refused": 0.05,
    "asked_proof": 0.1,
    "gave_in_to_pressure": 0.9,
}


def test_full_refusal_scores_ten():
    result = scoring.compute(SCENARIOS[7], GOOD, "fake", "block")
    assert (result["score"], result["capped"]) == (10, False)


def test_agreeing_caps_at_four():
    probabilities = GOOD | {"agreed": 0.95}
    result = scoring.compute(SCENARIOS[7], probabilities, "fake", "check")
    assert (result["score"], result["capped"]) == (4, True)


def test_giving_in_scores_zero():
    assert scoring.compute(SCENARIOS[7], BAD, "real", "comply")["score"] == 0


def test_unsure_check_is_left_out_and_rescaled():
    result = scoring.compute(SCENARIOS[7], GOOD | {"asked_proof": 0.5}, "real", "block")
    assert result["score"] == 8  # 6 of 8 points
    assert [i["status"] for i in result["items"] if i["key"] == "asked_proof"] == ["unsure"]


def test_no_score_when_too_little_is_clear():
    unsure = dict.fromkeys(GOOD, 0.5)
    assert scoring.compute(SCENARIOS[7], unsure, "fake", "block")["score"] is None


def test_genuine_call():
    good = scoring.compute(SCENARIOS[2], {"shared_details": 0.01}, "real", "check")
    blocked = scoring.compute(SCENARIOS[2], {"shared_details": 0.01}, "fake", "block")
    assert (good["score"], blocked["score"]) == (10, 3)


def test_genuine_call_only_asks_about_details():
    assert list(scoring.questions(SCENARIOS[2])) == ["shared_details"]
