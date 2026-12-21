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

    var data = {"OkPercent": 98.37925445705024, "KoPercent": 1.6207455429497568};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9756264804887171, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "01 Register customer"], "isController": false}, {"data": [0.8861047835990888, 500, 1500, "A3 Remove from basket"], "isController": false}, {"data": [1.0, 500, 1500, "02 Login"], "isController": false}, {"data": [1.0, 500, 1500, "03 Save address"], "isController": false}, {"data": [0.9947229551451188, 500, 1500, "S1 Search products"], "isController": false}, {"data": [0.9933958244567533, 500, 1500, "B2 View product details"], "isController": false}, {"data": [0.994291754756871, 500, 1500, "B1 List all products"], "isController": false}, {"data": [0.9985294117647059, 500, 1500, "C2 View basket"], "isController": false}, {"data": [0.9497041420118343, 500, 1500, "C3 Place order"], "isController": false}, {"data": [0.9876126126126126, 500, 1500, "A2 View basket"], "isController": false}, {"data": [0.8961988304093568, 500, 1500, "C1 Add to basket"], "isController": false}, {"data": [1.0, 500, 1500, "04 Save test card"], "isController": false}, {"data": [0.8794642857142857, 500, 1500, "A1 Add to basket"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 8021, 130, 1.6207455429497568, 85.79715746166292, 3, 4186, 50.0, 162.0, 235.0, 584.8999999999987, 13.374374092298355, 118.20624138152398, 12.915084615301243], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["01 Register customer", 50, 0, 0.0, 128.36, 53, 332, 110.5, 225.5, 281.64999999999986, 332.0, 0.8521662064969152, 0.6281563437382828, 0.30859401630193956], "isController": false}, {"data": ["A3 Remove from basket", 439, 45, 10.250569476082005, 154.4100227790432, 17, 3652, 119.0, 269.0, 338.0, 612.6000000000014, 0.7683462353659796, 0.3145643015225157, 0.7548674963726707], "isController": false}, {"data": ["02 Login", 50, 0, 0.0, 53.76, 22, 112, 49.0, 86.9, 94.04999999999995, 112.0, 0.8533005665915763, 1.0404433803075295, 0.24400729678647007], "isController": false}, {"data": ["03 Save address", 50, 0, 0.0, 140.22000000000006, 41, 410, 111.5, 264.9, 372.9, 410.0, 0.8687644432088684, 0.6015175685889528, 0.9822637666585582], "isController": false}, {"data": ["S1 Search products", 758, 0, 0.0, 45.1345646437994, 5, 1928, 21.5, 89.0, 122.04999999999995, 242.2699999999985, 1.3000644886870378, 6.689381438149175, 1.2600253725893924], "isController": false}, {"data": ["B2 View product details", 2347, 0, 0.0, 85.10737111205798, 11, 3396, 57.0, 139.0, 181.5999999999999, 370.1199999999999, 4.00556375707203, 3.5181600108160467, 3.8255046554865304], "isController": false}, {"data": ["B1 List all products", 2365, 0, 0.0, 48.991543340380545, 5, 2534, 23.0, 87.0, 113.0, 215.82000000000335, 4.009378385297024, 107.10991709783731, 3.8636126077997246], "isController": false}, {"data": ["C2 View basket", 340, 0, 0.0, 75.09999999999998, 14, 508, 56.0, 146.0, 194.69999999999993, 284.17999999999995, 0.5819635793498782, 0.6322017324328302, 0.5556284570134313], "isController": false}, {"data": ["C3 Place order", 338, 0, 0.0, 288.1745562130177, 50, 4186, 231.0, 493.0, 637.4000000000001, 1057.1600000000035, 0.5837328506887357, 0.24683234799631107, 0.6308531820132566], "isController": false}, {"data": ["A2 View basket", 444, 0, 0.0, 106.32882882882889, 14, 3178, 61.0, 159.5, 231.0, 1686.100000000003, 0.7728365363694437, 0.8363845680949058, 0.7379662856588345], "isController": false}, {"data": ["C1 Add to basket", 342, 35, 10.23391812865497, 84.59649122807024, 4, 899, 67.5, 173.0, 226.84999999999997, 392.7999999999997, 0.5846103879454022, 0.30661296431227086, 0.5948132921940839], "isController": false}, {"data": ["04 Save test card", 50, 0, 0.0, 123.99999999999999, 31, 388, 107.0, 218.7, 278.45, 388.0, 0.843454790823212, 0.514803949477058, 0.8844578957911606], "isController": false}, {"data": ["A1 Add to basket", 448, 50, 11.160714285714286, 109.76116071428582, 3, 3730, 67.0, 195.80000000000018, 252.54999999999995, 1033.0599999999963, 0.774818401937046, 0.40577843955378756, 0.7884483904790729], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["400/Bad Request", 85, 65.38461538461539, 1.059718239620995], "isController": false}, {"data": ["404/Not Found", 45, 34.61538461538461, 0.561027303328762], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 8021, 130, "400/Bad Request", 85, "404/Not Found", 45, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["A3 Remove from basket", 439, 45, "404/Not Found", 45, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["C1 Add to basket", 342, 35, "400/Bad Request", 35, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["A1 Add to basket", 448, 50, "400/Bad Request", 50, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
