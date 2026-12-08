"""Лаб 10: хоёр хэвийн, хоёр edge case, нэг mock тест (AAA)."""

from unittest.mock import Mock

import pytest

from game_logic import add_gold, award_enemy_gold


def test_normal_enemy_reward():
    # Arrange
    current_gold, reward = 100, 25
    # Act
    result = add_gold(current_gold, reward)
    # Assert
    assert result == 120


def test_first_enemy_reward():
    # Arrange
    current_gold, reward = 0, 50
    # Act
    result = add_gold(current_gold, reward)
    # Assert
    assert result == 50


@pytest.mark.parametrize(
    "current_gold,reward,expected",
    [(0, 0, 0), (10**18, 10**18, 2 * 10**18)],
    ids=["zero-balance-and-reward", "very-large-values"],
)
def test_edge_zero_and_large_values(current_gold, reward, expected):
    # Arrange: параметрээр хилийн өгөгдлийг бэлдсэн.
    # Act
    result = add_gold(current_gold, reward)
    # Assert
    assert result == expected


@pytest.mark.parametrize(
    "current_gold,reward", [(-1, 25), (100, -1)],
    ids=["negative-balance", "negative-reward"],
)
def test_edge_negative_values(current_gold, reward):
    # Arrange: параметрээр буруу өгөгдлийг бэлдсэн.
    # Act + Assert: алдаа үүсгэх дуудлагыг context manager дотор хийнэ.
    with pytest.raises(ValueError, match="Gold болон reward сөрөг байж болохгүй"):
        add_gold(current_gold, reward)


def test_enemy_reward_uses_mock_provider():
    # Arrange: API/өгөгдлийн сангийн оронд mock ашиглана.
    reward_provider = Mock(return_value=25)
    # Act
    result = award_enemy_gold(100, "goblin-01", reward_provider)
    # Assert
    assert result == 125
    reward_provider.assert_called_once_with("goblin-01")


