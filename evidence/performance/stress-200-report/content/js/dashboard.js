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

    var data = {"OkPercent": 99.31617055510861, "KoPercent": 0.6838294448913917};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.09131134352373291, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.2925, 500, 1500, "01 Register customer"], "isController": false}, {"data": [0.022911051212938006, 500, 1500, "A3 Remove from basket"], "isController": false}, {"data": [0.4175, 500, 1500, "02 Login"], "isController": false}, {"data": [0.2525, 500, 1500, "03 Save address"], "isController": false}, {"data": [0.08707865168539326, 500, 1500, "S1 Search products"], "isController": false}, {"data": [0.05773092369477912, 500, 1500, "B2 View product details"], "isController": false}, {"data": [0.09549461312438785, 500, 1500, "B1 List all products"], "isController": false}, {"data": [0.07364341085271318, 500, 1500, "C2 View basket"], "isController": false}, {"data": [0.0020161290322580645, 500, 1500, "C3 Place order"], "isController": false}, {"data": [0.06349206349206349, 500, 1500, "A2 View basket"], "isController": false}, {"data": [0.03745318352059925, 500, 1500, "C1 Add to basket"], "isController": false}, {"data": [0.2, 500, 1500, "04 Save test card"], "isController": false}, {"data": [0.03717948717948718, 500, 1500, "A1 Add to basket"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 7458, 51, 0.6838294448913917, 4775.397157414831, 7, 30016, 3686.5, 8759.1, 11904.449999999993, 27961.51999999999, 20.408498341706892, 169.2049178498424, 19.14454102000761], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["01 Register customer", 200, 0, 0.0, 4203.194999999999, 29, 13585, 3541.5, 9597.6, 12560.799999999997, 13208.66, 1.5230436504310212, 1.125609574423528, 0.5524900335831124], "isController": false}, {"data": ["A3 Remove from basket", 371, 0, 0.0, 8875.14016172507, 172, 16979, 8731.0, 14042.4, 15518.999999999998, 16794.039999999997, 1.0712233601764773, 0.43727672319703864, 1.0530474373651948], "isController": false}, {"data": ["02 Login", 200, 0, 0.0, 1744.6149999999996, 28, 5028, 1310.5, 4162.2, 4621.949999999997, 4950.860000000001, 1.4798919678863443, 1.8098038218210069, 0.42411044618742827], "isController": false}, {"data": ["03 Save address", 200, 0, 0.0, 4821.699999999999, 48, 12994, 4221.0, 11317.300000000001, 12481.099999999999, 12921.92, 1.3687473908252863, 0.9499761859340674, 1.550875003849602], "isController": false}, {"data": ["S1 Search products", 712, 0, 0.0, 2995.862359550562, 7, 5045, 3315.0, 4230.900000000001, 4485.0, 4880.61, 2.0434931103859393, 9.356947679257685, 1.9848415665010632], "isController": false}, {"data": ["B2 View product details", 1992, 0, 0.0, 4228.626004016052, 33, 9309, 3768.0, 7593.3, 8130.299999999998, 8792.769999999999, 5.7145479999082, 5.384650269913421, 5.473511450970211], "isController": false}, {"data": ["B1 List all products", 2042, 0, 0.0, 2975.7419196865794, 9, 5078, 3343.5, 4189.4, 4419.0, 4865.399999999999, 5.829455593936453, 155.73299533957578, 5.629537534971024], "isController": false}, {"data": ["C2 View basket", 258, 0, 0.0, 4110.693798449611, 60, 9128, 3682.5, 7540.4, 8080.699999999999, 9008.380000000003, 0.7570866834908152, 0.9100789915781443, 0.7248765699278127], "isController": false}, {"data": ["C3 Place order", 248, 51, 20.56451612903226, 20725.91532258066, 1100, 30016, 23034.5, 30002.0, 30003.0, 30005.0, 0.7339970876889746, 0.657068902496774, 0.6324175464889487], "isController": false}, {"data": ["A2 View basket", 378, 0, 0.0, 4286.486772486776, 20, 9253, 3793.5, 7766.6, 8399.25, 9129.36, 1.0813284892868382, 1.3054850199888435, 1.03513054878136], "isController": false}, {"data": ["C1 Add to basket", 267, 0, 0.0, 6940.644194756556, 109, 13056, 7068.0, 11079.2, 11999.0, 12756.439999999999, 0.7732944079518994, 0.4133016050927374, 0.7894612751827523], "isController": false}, {"data": ["04 Save test card", 200, 0, 0.0, 5641.279999999999, 71, 13351, 5678.5, 11842.300000000001, 12373.05, 13244.01, 1.2584473276870998, 0.7701906567364686, 1.3226662389256636], "isController": false}, {"data": ["A1 Add to basket", 390, 0, 0.0, 7007.961538461545, 57, 13068, 7102.5, 11049.400000000001, 12039.449999999999, 13002.63, 1.1068696873802666, 0.5915222917169252, 1.1297604043976783], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 51, 100.0, 0.6838294448913917], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 7458, 51, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 51, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["C3 Place order", 248, 51, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 51, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
