namespace Radiann.Logic
{
    public static class TritLogic
    {
        public static bool? Not(this bool? value) { return !value; }
        public static bool? And(this bool? left, bool? right) { return left & right; }
        public static bool? Or(this bool? left, bool? right) { return left | right; }
    }
}
