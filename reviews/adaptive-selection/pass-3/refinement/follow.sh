set -e
python3 checks.py >stress.txt
python3 priority.py >priority.txt
python3 narrow.py >narrow.txt
python3 regress.py >regress.txt
python3 repeat.py >repeat.txt
