import pytest

from game_logic import add_gold


def test_add_gold_increases_balance():
    current_gold, reward = 100, 25

    balance = add_gold(current_gold, reward)

    assert balance == 125


def test_add_gold_reaches_target_balance():
    current_gold, reward = 40, 60

    balance = add_gold(current_gold, reward)

    assert balance == 100


def test_zero_reward_keeps_balance():
    current_gold, reward = 100, 0

    balance = add_gold(current_gold, reward)

    assert balance == 100


def test_add_gold_preserves_large_integer_precision():
    current_gold, reward = 10**18, 25

    balance = add_gold(current_gold, reward)

    assert balance == 1_000_000_000_000_000_025


def test_negative_reward_raises_error():
    current_gold, reward = 100, -1

    with pytest.raises(ValueError) as error:
        add_gold(current_gold, reward)

    assert str(error.value) == "Gold болон reward сөрөг байж болохгүй"
