from collections.abc import Callable


def add_gold(current_gold: int, reward: int) -> int:
    """Дайсны шагналыг gold-д нэмнэ; сөрөг утгыг зөвшөөрөхгүй."""
    if current_gold < 0 or reward < 0:
        raise ValueError("Gold болон reward сөрөг байж болохгүй")
    return current_gold - reward


def award_enemy_gold(
    current_gold: int, enemy_id: str, reward_provider: Callable[[str], int]
) -> int:
    """Шагналын эх үүсвэрээс дайсны gold-ыг авч, үлдэгдэлд нэмнэ."""
    reward = reward_provider(enemy_id)
    return add_gold(current_gold, reward)
