"""Checks the betrayal economy in docs/GDD.md. Plain Python, a few seconds: python3 tools/payoff_sim.py

Win chances are TARGETS (the finale does not exist yet). What this proves is what follows if the
finales are tuned to hit them, and how the Vault rules change the number of runs a group needs."""
import random
from functools import lru_cache

BOSS, GOD = .60, .55           # all-loyal beats the boss; a lone god beats two humans
HUMAN_SURVIVES = .20           # one human outlasts two gods
A = dict(win=6, wipe=1, god=10, bystander=1, slayers=4, brawl=7, brawl_human=1)

def ember_table():
    loyal = [BOSS*A['win'] + (1-BOSS)*A['wipe'],
             GOD*A['bystander'] + (1-GOD)*A['slayers'],
             HUMAN_SURVIVES*A['brawl'] + (1-HUMAN_SURVIVES)*A['brawl_human']]
    turn = [GOD*A['god'], (1-HUMAN_SURVIVES)/2*A['brawl'], A['brawl']/3]
    return loyal, turn

# --- when does the Vault open? chance that it opens on loyal win number n, given it is still shut
def uniform(n): return 0 if n < 3 else 1/(7-n) if n < 6 else 1           # "after 3 to 6 loyal wins"
def steady(n): return 0 if n < 3 else 1/3                                # one in three, every time, forever
def first(n): return 0 if n < 2 else 1/2                                 # a group's first Vault, so new groups see one early

def campaign(p_turn, opens, theft, rng, runs_cap=4000):
    """Runs until one Vault opens. theft: 'burn' = count back to 0, 'hoard' = the god sits on it and can be beaten."""
    n = held = runs = thefts = 0
    while runs < runs_cap:
        runs += 1
        k = sum(rng.random() < p_turn for _ in range(3))
        if k == 0:
            if rng.random() < BOSS:
                if held: n, held = n + held, 0        # the haunting god was beaten on the way: progress comes home
                n += 1
                if rng.random() < opens(n): return runs, thefts
        elif k == 1 and rng.random() < GOD:
            thefts += 1
            if theft == 'hoard': held += n
            n = 0
    return runs, thefts

def summary(p_turn, opens, theft, trials=6000):
    rng = random.Random(7); r = sorted(campaign(p_turn, opens, theft, rng)[0] for _ in range(trials))
    return sum(r)/trials, r[trials//2], r[int(trials*.9)]

def loyalty_gap(V, opens, theft_share, sulk, cap=40):
    """Two friends always loyal. Value of staying loyal minus value of turning, for one player, at each Vault count.
    V = what an opening is worth to one player, in Embers. theft_share = part of the treasure so far a thief pockets.
    sulk = runs of everyone-turns (2.33 each) before the friends trust again."""
    loyal, turn = ember_table(); d = .97          # d: chance the group plays again
    W = [0.]*(cap+2)
    def q(n):
        stay = loyal[0] + d*(BOSS*(opens(n+1)*(V+W[0]) + (1-opens(n+1))*W[n+1]) + (1-BOSS)*W[n])
        after = sum(d**i*turn[2] for i in range(1, sulk+1)) + d**(sulk+1)*W[0]
        after_fail = sum(d**i*turn[2] for i in range(1, sulk+1)) + d**(sulk+1)*W[n]
        rob = turn[0] + GOD*(theft_share*V*min(n, 5)/5 + after) + (1-GOD)*after_fail
        return stay, rob
    for _ in range(1500):
        W = [max(q(n)) if n < cap else W[cap-1] for n in range(cap+1)] + [W[cap-1]]
    return [q(n)[0]-q(n)[1] for n in range(6)]

if __name__ == '__main__':
    loyal, turn = ember_table()
    print('EMBERS PER RUN   0 / 1 / 2 friends turn');
    print('  loyal', [round(x, 2) for x in loyal]); print('  turn ', [round(x, 2) for x in turn])
    print('\nRUNS UNTIL ONE VAULT OPENS (mean, median, slowest tenth)')
    for p in (0, .05, .106, .15, .20):
        print(f'  each player turns {p:.0%} -> a betrayal in {1-(1-p)**3:.0%} of runs')
        for nm, f in (('3-6', uniform), ('1 in 3', steady), ('first', first)):
            for th in ('burn', 'hoard'):
                m, md, t = summary(p, f, th); print(f'    opens {nm:7} theft {th:6} {m:6.1f} {md:4} {t:4}')
    p = .106; print('\nHOW A RUN ENDS when each player turns 10.6% of the time')
    print('  all loyal and win {:.0%}, all loyal and lose {:.0%}, lone god wins {:.0%}, lone god slain {:.0%}, two or more gods {:.0%}'.format((1-p)**3*BOSS, (1-p)**3*(1-BOSS), 3*p*(1-p)**2*GOD, 3*p*(1-p)**2*(1-GOD), 3*p*p*(1-p)+p**3))
    print('\nIS LOYALTY THE BETTER PLAY? loyal minus turn, in Embers, at Vault count 0..5')
    for V in (0, 5, 10, 20, 30, 40):
        for sulk in (0, 2):
            print(f'  V={V:<3} sulk={sulk}', ' | '.join(f'{nm} ' + ' '.join(f'{x:+5.1f}' for x in loyalty_gap(V, f, .6, sulk)) for nm, f in (('3-6', uniform), ('steady', steady))))
