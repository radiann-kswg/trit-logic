namespace RadianN.Logic
{
    /// <summary>
    /// Names of a three-way cycle for the same three values, as one example reading:
    /// fire beats grass, grass beats water, water beats fire. Used by Prevail and Succumb.
    /// </summary>
    public static class TritElement
    {
        public static readonly bool? Fire = false;
        public static readonly bool? Grass = null;
        public static readonly bool? Water = true;
    }

    /// <summary>
    /// The same cycle under the names of rock-paper-scissors:
    /// rock beats scissors, scissors beats paper, paper beats rock.
    /// </summary>
    public static class TritHand
    {
        public static readonly bool? Rock = TritElement.Fire;
        public static readonly bool? Scissors = TritElement.Grass;
        public static readonly bool? Paper = TritElement.Water;
    }

    public static class TritLogic
    {
        // Strong Kleene (K3)
        public static bool? Not(this bool? value) { return !value; }
        public static bool? And(this bool? left, bool? right) { return left & right; }
        public static bool? Or(this bool? left, bool? right) { return left | right; }

        // The rest computes on the order false < null < true as 0 < 1 < 2. Tables: docs/OPERATIONS.md.
        private static int Rank(bool? value) { return value.HasValue ? (value.Value ? 2 : 0) : 1; }
        private static bool? Trit(int rank) { return rank == 1 ? (bool?)null : rank == 2; }
        private static int Min(int a, int b) { return a < b ? a : b; }
        private static int Max(int a, int b) { return a > b ? a : b; }

        // Derived from K3
        public static bool? Nand(this bool? left, bool? right) { return !(left & right); }
        public static bool? Nor(this bool? left, bool? right) { return !(left | right); }
        public static bool? Xor(this bool? left, bool? right) { return left ^ right; }
        public static bool? Xnor(this bool? left, bool? right) { return !(left ^ right); }
        /// <summary>Kleene (material) implication: NOT left OR right.</summary>
        public static bool? Implies(this bool? left, bool? right) { return !left | right; }

        /// <summary>Lukasiewicz implication: null implies null is true.</summary>
        public static bool? ImpliesLukasiewicz(this bool? left, bool? right)
        {
            return Trit(Min(2, 2 - Rank(left) + Rank(right)));
        }
        /// <summary>Lukasiewicz strong conjunction: null with null is false.</summary>
        public static bool? AndLukasiewicz(this bool? left, bool? right)
        {
            return Trit(Max(0, Rank(left) + Rank(right) - 2));
        }
        /// <summary>Lukasiewicz strong disjunction: null with null is true.</summary>
        public static bool? OrLukasiewicz(this bool? left, bool? right)
        {
            return Trit(Min(2, Rank(left) + Rank(right)));
        }
        /// <summary>Goedel (here-and-there) implication: true when left is at most right, otherwise right.</summary>
        public static bool? ImpliesGodel(this bool? left, bool? right)
        {
            return Rank(left) <= Rank(right) ? true : right;
        }
        /// <summary>RM3 (Sobocinski) implication.</summary>
        public static bool? ImpliesRM3(this bool? left, bool? right)
        {
            int a = Rank(left), b = Rank(right);
            return Trit(a <= b ? Max(2 - a, b) : Min(2 - a, b));
        }
        /// <summary>Bochvar internal / Weak Kleene conjunction: null if either side is null.</summary>
        public static bool? AndWeak(this bool? left, bool? right)
        {
            return left.HasValue && right.HasValue ? left & right : null;
        }
        /// <summary>Bochvar internal / Weak Kleene disjunction: null if either side is null.</summary>
        public static bool? OrWeak(this bool? left, bool? right)
        {
            return left.HasValue && right.HasValue ? left | right : null;
        }
        /// <summary>McCarthy conjunction: decided from the left, so not commutative. Both arguments are still evaluated.</summary>
        public static bool? AndThen(this bool? left, bool? right) { return left == true ? right : left; }
        /// <summary>McCarthy disjunction: decided from the left, so not commutative. Both arguments are still evaluated.</summary>
        public static bool? OrElse(this bool? left, bool? right) { return left == false ? right : left; }

        /// <summary>Tarski's L, Bochvar's external assertion.</summary>
        public static bool IsTrue(this bool? value) { return value == true; }
        /// <summary>Tarski's M; the designated values of LP.</summary>
        public static bool IsNotFalse(this bool? value) { return value != false; }
        /// <summary>Tarski's I.</summary>
        public static bool IsNull(this bool? value) { return !value.HasValue; }
        /// <summary>Goedel negation.</summary>
        public static bool IsFalse(this bool? value) { return value == false; }
        /// <summary>false to null to true to false. The inverse of Post's cyclic negation.</summary>
        public static bool? CycleUp(this bool? value) { return Trit((Rank(value) + 1) % 3); }
        /// <summary>Post's cyclic negation: true to null to false to true.</summary>
        public static bool? CycleDown(this bool? value) { return Trit((Rank(value) + 2) % 3); }

        /// <summary>The value both sides agree on, otherwise null.</summary>
        public static bool? Consensus(this bool? left, bool? right) { return left == right ? left : null; }
        /// <summary>The middle of three values in the order false, null, true (a majority vote).</summary>
        public static bool? Median(this bool? a, bool? b, bool? c)
        {
            int x = Rank(a), y = Rank(b), z = Rank(c);
            return Trit(Max(Min(x, y), Min(Max(x, y), z)));
        }

        // Three-way cycle: fire beats grass, grass beats water, water beats fire (a value beats its CycleUp).
        private static bool? Beaten(bool? value)
        {
            return value == TritElement.Fire ? TritElement.Grass : value == TritElement.Grass ? TritElement.Water : TritElement.Fire;
        }
        /// <summary>The one that prevails in the three-way cycle; the value itself when both are the same.</summary>
        public static bool? Prevail(this bool? left, bool? right) { return Beaten(right) == left ? right : left; }
        /// <summary>The one Prevail does not choose.</summary>
        public static bool? Succumb(this bool? left, bool? right) { return Beaten(right) == left ? left : right; }
    }
}
