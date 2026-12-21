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

    var data = {"OkPercent": 98.71024292511896, "KoPercent": 1.2897570748810419};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9803405960430753, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.96, 500, 1500, "01 Register customer"], "isController": false}, {"data": [0.9578713968957872, 500, 1500, "A3 Remove from basket"], "isController": false}, {"data": [0.96, 500, 1500, "02 Login"], "isController": false}, {"data": [0.93, 500, 1500, "03 Save address"], "isController": false}, {"data": [0.9994165694282381, 500, 1500, "S1 Search products"], "isController": false}, {"data": [0.9989307100085543, 500, 1500, "B2 View product details"], "isController": false}, {"data": [1.0, 500, 1500, "B1 List all products"], "isController": false}, {"data": [0.9419795221843004, 500, 1500, "C2 View basket"], "isController": false}, {"data": [0.7965517241379311, 500, 1500, "C3 Place order"], "isController": false}, {"data": [0.9668141592920354, 500, 1500, "A2 View basket"], "isController": false}, {"data": [0.9408783783783784, 500, 1500, "C1 Add to basket"], "isController": false}, {"data": [0.95, 500, 1500, "04 Save test card"], "isController": false}, {"data": [0.9638949671772429, 500, 1500, "A1 Add to basket"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 7986, 103, 1.2897570748810419, 102.01126972201374, 2, 1736, 68.0, 219.0, 300.64999999999964, 568.3900000000003, 13.315858977950299, 118.33641861012596, 12.441646199327705], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["01 Register customer", 50, 2, 4.0, 204.68, 6, 443, 190.0, 379.7, 405.24999999999983, 443.0, 0.8479606546256253, 0.6852085188247264, 0.29481538306622573], "isController": false}, {"data": ["A3 Remove from basket", 451, 15, 3.3259423503325944, 205.00221729490033, 3, 1070, 175.0, 373.20000000000005, 449.0, 605.4000000000001, 0.7948789351794734, 0.33022938855568207, 0.7607584043906928], "isController": false}, {"data": ["02 Login", 50, 2, 4.0, 84.94, 7, 282, 68.0, 194.09999999999994, 256.8999999999999, 282.0, 0.8446088616361763, 1.029944419458099, 0.23670493272690418], "isController": false}, {"data": ["03 Save address", 50, 2, 4.0, 206.98000000000002, 6, 628, 160.5, 453.29999999999995, 553.9499999999998, 628.0, 0.8501666326600014, 0.5809693387403931, 0.936295818667959], "isController": false}, {"data": ["S1 Search products", 857, 0, 0.0, 54.481913652275416, 6, 771, 40.0, 115.40000000000009, 139.0999999999999, 211.41999999999996, 1.4812561466944827, 7.148791691116611, 1.3861508356695813], "isController": false}, {"data": ["B2 View product details", 2338, 0, 0.0, 97.14841745081242, 13, 777, 74.0, 188.0, 239.0, 332.6100000000001, 3.9965675331024504, 3.7713279185370308, 3.696899086456115], "isController": false}, {"data": ["B1 List all products", 2352, 0, 0.0, 52.680697278911595, 6, 358, 38.0, 116.70000000000027, 149.0, 225.0, 3.990532664851246, 106.60645662077215, 3.7222755961621665], "isController": false}, {"data": ["C2 View basket", 293, 17, 5.802047781569966, 96.29351535836173, 3, 394, 78.0, 187.80000000000007, 227.20000000000005, 352.08000000000004, 0.502445348350676, 0.5903404613837311, 0.4586920499813083], "isController": false}, {"data": ["C3 Place order", 290, 16, 5.517241379310345, 410.62758620689675, 3, 1736, 356.5, 731.7, 880.9, 1238.6799999999987, 0.5001457321184966, 0.21709248578465104, 0.5214393153996595], "isController": false}, {"data": ["A2 View basket", 452, 15, 3.3185840707964602, 96.92699115044249, 3, 453, 75.0, 191.89999999999992, 235.34999999999997, 396.8199999999998, 0.7910880085409502, 0.9370822777471494, 0.736285036710334], "isController": false}, {"data": ["C1 Add to basket", 296, 17, 5.743243243243243, 123.54391891891892, 3, 666, 100.5, 241.90000000000003, 290.9499999999997, 412.0899999999999, 0.5042701116038345, 0.3002971238076823, 0.4925511020687], "isController": false}, {"data": ["04 Save test card", 50, 2, 4.0, 214.56000000000003, 6, 665, 207.0, 401.8, 437.14999999999986, 665.0, 0.8337641114575864, 0.5041015983258017, 0.8498368688405676], "isController": false}, {"data": ["A1 Add to basket", 457, 15, 3.2822757111597376, 134.01094091903707, 2, 742, 112.0, 256.79999999999995, 320.39999999999986, 485.8800000000002, 0.7934523685508122, 0.4515527446159829, 0.7890016102351882], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: An established connection was aborted by the software in your host machine", 1, 0.970873786407767, 0.01252191334835963], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 2, 1.941747572815534, 0.02504382669671926], "isController": false}, {"data": ["500/Internal Server Error", 32, 31.067961165048544, 0.40070122714750817], "isController": false}, {"data": ["401/Unauthorized", 68, 66.01941747572816, 0.8514901076884548], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 7986, 103, "401/Unauthorized", 68, "500/Internal Server Error", 32, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 2, "Non HTTP response code: java.net.SocketException/Non HTTP response message: An established connection was aborted by the software in your host machine", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["01 Register customer", 50, 2, "Non HTTP response code: java.net.SocketException/Non HTTP response message: An established connection was aborted by the software in your host machine", 1, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["A3 Remove from basket", 451, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02 Login", 50, 2, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 1, "401/Unauthorized", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["03 Save address", 50, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["C2 View basket", 293, 17, "401/Unauthorized", 17, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["C3 Place order", 290, 16, "401/Unauthorized", 16, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["A2 View basket", 452, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["C1 Add to basket", 296, 17, "500/Internal Server Error", 17, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["04 Save test card", 50, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["A1 Add to basket", 457, 15, "500/Internal Server Error", 15, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
