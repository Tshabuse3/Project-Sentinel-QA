# performance – URG Web Store load test (Apache JMeter)

Requirement (meeting notes): **50 concurrent users** against the local Juice Shop, observe response times, find bottlenecks.
Client NFRs used as the pass/fail bar: **NFR-01** search/listing p95 < 800 ms; **NFR-02** login, basket, checkout p95 < 1.5 s and error rate < 1 %.

## Workload model
| Journey | Share | Requests |
|---|---|---|
| Browse | 60 % | list all products, view one product |
| Search | 20 % | search with a term from `data/search-terms.csv` |
| Add to basket | 12 % | add a product, view basket, remove it |
| Checkout | 8 % | add a product, view basket, place the order |

- Each virtual user registers its **own** account, logs in once (token and basket id are extracted and reused – token correlation), and saves an address and a test card.
- **Think time:** 2–5 s random between requests. **Data pools:** `data/search-terms.csv`, `data/products.csv`.
- **Checks on every response:** status code, plus body content where it proves success (e.g. `orderConfirmation`).
- Defaults: 50 users, 60 s ramp-up, 600 s (10 min) steady run. Override with `-Jusers=`, `-Jrampup=`, `-Jduration=`, `-Jhost=`, `-Jport=`.

## Run (from the project root, Juice Shop running on port 3000)
```
jmeter -n -t performance/juice-shop-load.jmx -l performance/results/load-50.jtl -e -o performance/results/load-50-report
```
Open `performance/results/load-50-report/index.html` for the HTML dashboard (response times, percentiles, errors, throughput).

Quick smoke check first (2 users, 1 minute):
```
jmeter -n -t performance/juice-shop-load.jmx -l performance/results/smoke.jtl -e -o performance/results/smoke-report -Jusers=2 -Jrampup=5 -Jduration=60
```
Record container resource use in a second terminal while the test runs: `docker stats`.
