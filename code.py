"""Find a majority candidate using divide and conquer."""


def count_votes(votes, low, high, candidate):
    """Count occurrences of candidate in the inclusive range."""
    return sum(vote == candidate for vote in votes[low:high + 1])


def find_majority(votes, low, high):
    """Return a majority candidate in the inclusive range, or None."""
    if low > high:
        return None

    if low == high:
        return votes[low]

    mid = (low + high) // 2
    left_candidate = find_majority(votes, low, mid)
    right_candidate = find_majority(votes, mid + 1, high)

    if left_candidate == right_candidate:
        return left_candidate

    segment_size = high - low + 1
    left_count = count_votes(votes, low, high, left_candidate)
    right_count = count_votes(votes, low, high, right_candidate)

    if left_count > segment_size // 2:
        return left_candidate
    if right_count > segment_size // 2:
        return right_candidate

    return None


def read_election():
    """Read and validate election input from the terminal."""
    while True:
        try:
            vote_count = int(input("Enter number of votes: ").strip())
            if vote_count < 0:
                print("Number of votes must be zero or greater.")
                continue
            break
        except ValueError:
            print("Please enter a whole number.")

    while True:
        votes = input(
            "Enter the votes separated by space (e.g., A B A A C A A): "
        ).split()
        if len(votes) == vote_count:
            return votes
        print(f"Please enter exactly {vote_count} vote(s); received {len(votes)}.")


def main():
    votes = read_election()
    if not votes:
        print("no majority")
        return

    result = find_majority(votes, 0, len(votes) - 1)
    if result is not None:
        print("majority candidate =", result)
    else:
        print("no majority")


if __name__ == "__main__":
    main()
