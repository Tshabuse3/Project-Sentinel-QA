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

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.09479887266205483, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.03333333333333333, 500, 1500, "01 Register customer"], "isController": false}, {"data": [0.050314465408805034, 500, 1500, "A3 Remove from basket"], "isController": false}, {"data": [0.02666666666666667, 500, 1500, "02 Login"], "isController": false}, {"data": [0.0, 500, 1500, "03 Save address"], "isController": false}, {"data": [0.14150943396226415, 500, 1500, "S1 Search products"], "isController": false}, {"data": [0.11204343534057255, 500, 1500, "B2 View product details"], "isController": false}, {"data": [0.12940057088487156, 500, 1500, "B1 List all products"], "isController": false}, {"data": [0.11507936507936507, 500, 1500, "C2 View basket"], "isController": false}, {"data": [0.059322033898305086, 500, 1500, "C3 Place order"], "isController": false}, {"data": [0.11042944785276074, 500, 1500, "A2 View basket"], "isController": false}, {"data": [0.03787878787878788, 500, 1500, "C1 Add to basket"], "isController": false}, {"data": [0.0, 500, 1500, "04 Save test card"], "isController": false}, {"data": [0.03823529411764706, 500, 1500, "A1 Add to basket"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3903, 0, 0.0, 3485.243402510895, 5, 20552, 2276.0, 7013.999999999997, 10032.399999999998, 15643.16, 21.39650134584706, 174.53225454566012, 19.981726948257524], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["01 Register customer", 150, 0, 0.0, 9071.253333333334, 793, 15623, 9896.5, 14847.5, 15039.0, 15613.82, 5.915059742103396, 4.3743715249024016, 2.1446712705548325], "isController": false}, {"data": ["A3 Remove from basket", 159, 0, 0.0, 5114.125786163524, 103, 10321, 5370.0, 8184.0, 8579.0, 9913.000000000004, 1.20310537387067, 0.49111137331830085, 1.184617205352684], "isController": false}, {"data": ["02 Login", 150, 0, 0.0, 4567.166666666668, 625, 6124, 4777.0, 5688.0, 5854.25, 6082.18, 5.098745708555695, 6.241482173510317, 1.4603126380910296], "isController": false}, {"data": ["03 Save address", 150, 0, 0.0, 8982.38, 3776, 15765, 9258.0, 14311.400000000001, 15196.3, 15726.75, 4.351988858908521, 3.0259922534598314, 4.935172365958743], "isController": false}, {"data": ["S1 Search products", 371, 0, 0.0, 1794.9649595687338, 5, 3371, 1819.0, 2509.0, 2777.9999999999995, 3311.6799999999994, 2.5244621058504917, 11.48699897762687, 2.4552411401416694], "isController": false}, {"data": ["B2 View product details", 1013, 0, 0.0, 2516.1352418558745, 13, 5934, 2245.0, 4051.6, 4491.799999999999, 5702.900000000001, 6.988472125447559, 6.5867255248252885, 6.70256317996178], "isController": false}, {"data": ["B1 List all products", 1051, 0, 0.0, 1788.8239771646024, 6, 3383, 1845.0, 2419.400000000001, 2700.2, 3156.640000000001, 7.028454876784699, 187.76407383722875, 6.79631597535694], "isController": false}, {"data": ["C2 View basket", 126, 0, 0.0, 2429.285714285716, 26, 5532, 2213.0, 4023.6, 4798.249999999998, 5532.0, 0.9087434098072166, 1.099058046436067, 0.8716749840428986], "isController": false}, {"data": ["C3 Place order", 118, 0, 0.0, 11769.22881355932, 328, 20552, 13577.5, 17371.9, 18043.45, 20308.420000000002, 0.9004815286818629, 0.3807700214055143, 0.979834078647141], "isController": false}, {"data": ["A2 View basket", 163, 0, 0.0, 2536.7177914110425, 28, 5806, 2241.0, 4241.2, 5125.5999999999985, 5734.959999999998, 1.2072196176891001, 1.4598278925130166, 1.1580012900770993], "isController": false}, {"data": ["C1 Add to basket", 132, 0, 0.0, 4275.378787878788, 175, 8393, 4014.5, 6320.3, 6832.15, 8339.539999999997, 0.894260473687063, 0.4785095383549672, 0.9144985684210882], "isController": false}, {"data": ["04 Save test card", 150, 0, 0.0, 6211.466666666666, 3310, 14295, 5778.5, 8949.800000000007, 9793.15, 13788.060000000009, 4.95785820525533, 3.040561477441745, 5.215531265493307], "isController": false}, {"data": ["A1 Add to basket", 170, 0, 0.0, 4102.317647058822, 74, 7329, 4023.5, 5995.7, 6681.9, 7235.279999999999, 1.16938950988822, 0.6257523645743767, 1.195903643594153], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3903, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
