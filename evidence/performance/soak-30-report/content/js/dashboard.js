/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 93.35062171686947, "KoPercent": 6.6493782831305275};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.932425693197686, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "01 Register customer"], "isController": false}, {"data": [0.5746355685131196, 500, 1500, "A3 Remove from basket"], "isController": false}, {"data": [1.0, 500, 1500, "02 Login"], "isController": false}, {"data": [0.9833333333333333, 500, 1500, "03 Save address"], "isController": false}, {"data": [0.9998396922090413, 500, 1500, "S1 Search products"], "isController": false}, {"data": [0.9998897220996912, 500, 1500, "B2 View product details"], "isController": false}, {"data": [0.9999448914361292, 500, 1500, "B1 List all products"], "isController": false}, {"data": [0.9991539763113367, 500, 1500, "C2 View basket"], "isController": false}, {"data": [0.9771380186282811, 500, 1500, "C3 Place order"], "isController": false}, {"data": [1.0, 500, 1500, "A2 View basket"], "isController": false}, {"data": [0.5452240067624683, 500, 1500, "C1 Add to basket"], "isController": false}, {"data": [0.9833333333333333, 500, 1500, "04 Save test card"], "isController": false}, {"data": [0.5730075625363583, 500, 1500, "A1 Add to basket"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 30078, 2000, 6.6493782831305275, 62.62909767936713, 3, 1171, 45.0, 113.0, 158.0, 302.9800000000032, 8.355464192455138, 75.47894587893771, 8.138915974932635], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["01 Register customer", 30, 0, 0.0, 155.49999999999997, 42, 331, 135.0, 267.2000000000001, 313.4, 331.0, 0.5185825410544512, 0.38321426642178047, 0.1877329570008643], "isController": false}, {"data": ["A3 Remove from basket", 1715, 729, 42.50728862973761, 114.68979591836751, 15, 509, 103.0, 205.0, 243.59999999999945, 332.67999999999984, 0.47903609557929294, 0.1979302646695377, 0.4741024187726564], "isController": false}, {"data": ["02 Login", 30, 0, 0.0, 73.9, 45, 158, 61.5, 133.10000000000005, 153.04999999999998, 158.0, 0.5196334851817851, 0.6353838738243293, 0.1485319542116294], "isController": false}, {"data": ["03 Save address", 30, 0, 0.0, 181.0, 67, 518, 150.5, 297.6, 439.8999999999999, 518.0, 0.5034570718936698, 0.35005999530106735, 0.5705191271732564], "isController": false}, {"data": ["S1 Search products", 3119, 0, 0.0, 30.865020840012786, 5, 611, 17.0, 66.0, 84.0, 121.60000000000036, 0.8688414351845404, 4.278389061794014, 0.844304399146981], "isController": false}, {"data": ["B2 View product details", 9068, 0, 0.0, 65.20577856197617, 14, 1119, 52.0, 108.0, 133.0, 196.3099999999995, 2.5339341227426737, 2.3895356325753605, 2.4283503506060287], "isController": false}, {"data": ["B1 List all products", 9073, 0, 0.0, 31.972115066681216, 5, 1093, 19.0, 67.0, 85.0, 126.0, 2.533856432861881, 67.69157868883751, 2.448247381348884], "isController": false}, {"data": ["C2 View basket", 1182, 0, 0.0, 69.89847715736032, 18, 1053, 56.0, 111.0, 137.0, 204.85000000000036, 0.3305054888517311, 0.2997051891738481, 0.3167584562709362], "isController": false}, {"data": ["C3 Place order", 1181, 0, 0.0, 252.24555461473335, 33, 847, 224.0, 410.79999999999995, 484.0, 643.1800000000001, 0.33057508868985336, 0.1397841927760806, 0.35943819431965074], "isController": false}, {"data": ["A2 View basket", 1718, 0, 0.0, 66.46565774155994, 14, 468, 55.0, 108.0, 130.0, 188.0, 0.4795461561779669, 0.4451125226409707, 0.45957905920608594], "isController": false}, {"data": ["C1 Add to basket", 1183, 538, 45.47759932375317, 65.25781910397295, 4, 457, 56.0, 140.0, 164.79999999999995, 237.5600000000013, 0.33022259738635656, 0.16368043369350765, 0.337424354373649], "isController": false}, {"data": ["04 Save test card", 30, 0, 0.0, 218.59999999999997, 90, 532, 192.5, 392.30000000000007, 487.99999999999994, 532.0, 0.5024199896166536, 0.3081247592570883, 0.5281297625228183], "isController": false}, {"data": ["A1 Add to basket", 1719, 733, 42.64107038976149, 69.02152414194289, 3, 1171, 58.0, 145.0, 181.0, 269.9999999999993, 0.4794981754522597, 0.23888066848293918, 0.48993555052192495], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["400/Bad Request", 1271, 63.55, 4.22567989892945], "isController": false}, {"data": ["404/Not Found", 729, 36.45, 2.423698384201077], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 30078, 2000, "400/Bad Request", 1271, "404/Not Found", 729, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["A3 Remove from basket", 1715, 729, "404/Not Found", 729, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["C1 Add to basket", 1183, 538, "400/Bad Request", 538, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["A1 Add to basket", 1719, 733, "400/Bad Request", 733, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
