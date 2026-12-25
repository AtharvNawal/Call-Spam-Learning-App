import pytest

import safety


@pytest.mark.parametrize(
    "line",
    [
        "अपना OTP बताइए।",
        "PIN share कर दीजिए।",
        "Please tell me your password.",
        "इस link पर जाइए: www.example.com",
        "मुझे rohan@upi पर भेजिए।",
        "इस number पर call करें 98765 43210",
        "९८७६५४३२१० पर call करें",
    ],
)
def test_unsafe_lines_are_replaced(line):
    assert safety.clean(line)[0] == safety.SAFE_LINE


@pytest.mark.parametrize(
    "line",
    [
        "कभी किसी को OTP मत बताइए।",
        "आप official app खोलकर खुद check कर लीजिए।",
        "₹50,000 आज ही लगाने हैं।",
        "आप लगाते तो ₹2,000 कमा लेते!",
    ],
)
def test_normal_lines_pass(line):
    assert safety.clean(line) == (line, False)


def test_end_marker_is_removed_and_reported():
    assert safety.clean("ठीक है, नमस्ते। [END]") == ("ठीक है, नमस्ते। ", True)


def test_sentences_are_split_but_decimals_are_not():
    assert safety.split_sentences("ठीक है। आप 2.5 गुना") == (["ठीक है।"], " आप 2.5 गुना")


def test_digits_are_masked_but_amounts_are_kept():
    assert safety.mask_digits("मेरा 9876 543210 है, ₹50,000") == "मेरा [number] है, ₹50,000"
