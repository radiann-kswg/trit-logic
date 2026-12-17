"""三値論理。False < None < True の順で、既定の論理は Strong Kleene。"""

FIRE, GRASS, WATER = ROCK, SCISSORS, PAPER = _VALUES = (False, None, True)


def _rank(value):
    if value is None:
        return 1
    if type(value) is not bool:
        raise TypeError("expected False, None or True")
    return 2 if value else 0


def not_(value):
    return _VALUES[2 - _rank(value)]


def and_(a, b):
    return _VALUES[min(_rank(a), _rank(b))]


def or_(a, b):
    return _VALUES[max(_rank(a), _rank(b))]


def nand(a, b):
    return not_(and_(a, b))


def nor(a, b):
    return not_(or_(a, b))


def xor(a, b):
    return or_(and_(a, not_(b)), and_(not_(a), b))


def xnor(a, b):
    return not_(xor(a, b))


def implies(a, b):
    return or_(not_(a), b)


def implies_lukasiewicz(a, b):
    return _VALUES[min(2, 2 - _rank(a) + _rank(b))]


def and_lukasiewicz(a, b):
    return _VALUES[max(0, _rank(a) + _rank(b) - 2)]


def or_lukasiewicz(a, b):
    return _VALUES[min(2, _rank(a) + _rank(b))]


def implies_godel(a, b):
    return True if _rank(a) <= _rank(b) else b


def implies_rm3(a, b):
    op = or_ if _rank(a) <= _rank(b) else and_
    return op(not_(a), b)


def and_weak(a, b):
    x, y = _rank(a), _rank(b)
    return None if 1 in (x, y) else _VALUES[min(x, y)]


def or_weak(a, b):
    x, y = _rank(a), _rank(b)
    return None if 1 in (x, y) else _VALUES[max(x, y)]


def and_then(a, b):
    _rank(b)
    return b if _rank(a) == 2 else a


def or_else(a, b):
    _rank(b)
    return b if _rank(a) == 0 else a


def is_true(value):
    return _rank(value) == 2


def is_not_false(value):
    return _rank(value) != 0


def is_null(value):
    return _rank(value) == 1


def is_false(value):
    return _rank(value) == 0


def cycle_up(value):
    return _VALUES[(_rank(value) + 1) % 3]


def cycle_down(value):
    return _VALUES[(_rank(value) - 1) % 3]


def consensus(a, b):
    return a if _rank(a) == _rank(b) else None


def median(a, b, c):
    return sorted((a, b, c), key=_rank)[1]


# 3 すくみの読み方の一例
def prevail(a, b):
    return b if (_rank(a) - _rank(b)) % 3 == 1 else a


def succumb(a, b):
    return a if (_rank(a) - _rank(b)) % 3 == 1 else b
