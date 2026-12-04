"""Лаб 10: хоёр хэвийн, хоёр edge case, нэг mock тест (AAA)."""

from game_logic import add_gold


def test_normal_enemy_reward():
    # Arrange
    current_gold, reward = 100, 25
    # Act
    result = add_gold(current_gold, reward)
    # Assert
    assert result == 125


def test_first_enemy_reward():
    # Arrange
    current_gold, reward = 0, 50
    # Act
    result = add_gold(current_gold, reward)
    # Assert
    assert result == 50


